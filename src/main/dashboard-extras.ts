// ── KRH Dashboard: the extra pages ──
// Servers (ping per region, favourite regions), Rejoin last game and favourite games, session History, game
// Profiles, Diagnostics, Updates / What's new, a keybind overview and the automatic cache limit. Every handler is a
// `dash:*` channel like the rest of the dashboard, and every value from the page is validated again here.

import { app, clipboard, ipcMain, nativeImage, shell } from 'electron';
import { closeSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, statSync, writeFileSync } from 'fs';
import { basename, dirname, join as joinPath } from 'path';
import { clientStatsSnapshot } from './client-stats';
import { allSessions, getStats, kd, fmtDuration, summaryText, topMap } from './session-stats';
import { renderMarkdown } from '../shared/markdown';
import { pickBest } from '../shared/region-pick';
import { getPingHistory } from './ping-history';
import { applyScriptUpdate, checkScriptUpdates, scriptUpdatesView, skipScriptUpdate, undoScriptUpdate } from './script-updates';
import type { ScriptIO } from './script-updates';
import { coachApply, coachKeep, coachUndo, coachView } from './perf-coach';
import { phasesView } from './play-log';
import { postToDiscord } from './discord-webhook';
import { buildCard } from '../shared/weekly-card';
import type { CardSession } from '../shared/weekly-card';
import { warmupInsight } from '../shared/warmup';
import type { UpdateMode } from '../shared/script-updates';
import type { ScriptHealth } from '../shared/script-health';
import { dismissBanner, watchView } from './game-watch';
import { recentImpacts } from '../shared/impact';
import { redact } from '../shared/redact';
import { filterId, filterLog, isLogFileName, LOG_FILTERS } from '../shared/log-filter';
import { electronLog, getLogPath } from './logger';
import { liveData, type LiveKind } from './game-api';
import type { DoctorResult } from './perf-doctor';
import type { NewsResult } from './news-feed';
import type { AutoDisabled } from './userscript-guard';
import type { BackupResult } from './backup';

export interface ExtraDeps {
  dataPath: string;
  version: string;
  buildSystemInfo: () => Promise<string>;
  logTail: () => string;
  /** Extra report sections: userscript health, connection events, script search, backups (already plain text). */
  extraReport: () => string;
  copyText: (text: string) => void;
  getPings: (force: boolean) => Promise<Record<string, number>>;
  getMatchmakerRegions: () => string[];
  setMatchmakerRegions: (regions: string[]) => void;
  currentGameUrl: () => string | null;
  launchGame: (url: string) => void;
  profiles: () => string[];
  saveProfile: (name: string) => Promise<boolean>;
  applyProfile: (name: string) => Promise<boolean>;
  deleteProfile: (name: string) => boolean;
  applyLowEndAndRestart: () => void;
  perfDoctor: () => Promise<DoctorResult>;
  /** Full backup of settings, userscripts, custom CSS and statistics into one file (asks where to save). */
  backupCreate: () => Promise<BackupResult>;
  /** Restore such a file (asks which file, then asks to confirm). */
  backupRestore: () => Promise<BackupResult>;
  news: (force: boolean) => Promise<NewsResult>;
  openHubRoute: (route: string) => void;
  scriptGuard: { list: () => AutoDisabled[]; reenable: (file: string) => Promise<boolean>; dismiss: (file: string) => void };
  checkUpdates: () => Promise<{ latest: string | null }>;
  /** Step-by-step explanation of the update check, plus the recent update lines of the log. */
  diagnoseUpdates: () => Promise<{ latest: string | null; available: boolean; report: string; logTail: string }>;
  fetchChangelog: (version: string) => Promise<string>;
  keybinds: () => Record<string, { key: string; ctrl: boolean; shift: boolean; alt: boolean }>;
  cacheSizeBytes: () => Promise<number>;
  clearCache: () => Promise<void>;
  /** FPS statistics switched on (the performance coach needs the measurements). */
  fpsStatsOn: () => boolean;
  /** Userscripts that failed in this start. */
  failingScripts: () => ScriptHealth[];
  /** The settings changes that were saved (newest last), for "did that help?". */
  settingsChanges: () => Array<{ at: number; key: string; fields: string[] }>;
  scriptUpdateMode: () => UpdateMode;
  setScriptUpdateMode: (mode: UpdateMode) => void;
  scriptIO: () => ScriptIO;
  /** Reloads the game page when it is open (a changed userscript runs after that). */
  reloadGame: () => void;
  discordWebhook: () => string;
}

interface FavoriteGame { name: string; url: string }
interface RecentGame { url: string; /** Name of the game window tab, for example "Sandstorm - Krunker" ('' until the game has set it). */ title: string; at: number }
interface DashData {
  lastGame: { url: string; at: number } | null;
  recentGames: RecentGame[];
  favGames: FavoriteGame[];
  favRegions: string[];
  cacheLimitMb: number;
}
const DEFAULT_DATA: DashData = { lastGame: null, recentGames: [], favGames: [], favRegions: [], cacheLimitMb: 0 };

/** Ping region codes (what the ping list shows) and the id the matchmaker filters by. */
export const REGION_IDS: Record<string, string> = {
  SV: 'us-ca-sv', TOK: 'jb-hnd', FRA: 'de-fra', MBI: 'as-mb', SYD: 'au-syd',
  SIN: 'sgp', DAL: 'us-tx', BHN: 'me-bhn', BRZ: 'brz', NY: 'us-nj',
};
const KEYBIND_LABELS: Record<string, string> = {
  reload: 'Reload the game', newMatch: 'New match', copyGameLink: 'Copy game link', joinFromClipboard: 'Join from clipboard',
  devTools: 'Developer tools', matchmaker: 'Find a match', matchmakerCancel: 'Cancel the search', fullscreenToggle: 'Fullscreen',
  screenshot: 'Screenshot', screenshotArea: 'Screenshot area', record: 'Record', recordPause: 'Pause recording',
  hubToggle: 'Open / hide the KRH website window', dashboard: 'Show / hide the dashboard over the game',
  openSocial: 'Open Krunker Social', openEditor: 'Open the Krunker Editor',
};
/** A Krunker game link: the real host, a game code, nothing else. */
const GAME_URL = /^https:\/\/krunker\.io\/\?game=[A-Za-z0-9:._-]{3,64}$/;

/** Turns whatever the person pasted into the one link shape we trust: https://krunker.io/?game=ID.
 *  Accepts a full link, a link without https://, a link with extra bits after the game id, or a bare id like FRA:abc12. */
const BARE_GAME_ID = /^[A-Za-z]{2,5}:[A-Za-z0-9._-]{2,40}$/;
function normalizeGameLink(raw: string): string | null {
  const s = raw.trim().replace(/^[<"'(]+|[>"')]+$/g, '');
  if (!s || s.length > 300) return null;
  if (BARE_GAME_ID.test(s)) return 'https://krunker.io/?game=' + s;
  let u: URL;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.toLowerCase();
  if (host !== 'krunker.io' && host !== 'www.krunker.io') return null;
  const game = u.searchParams.get('game');
  if (!game) return null;
  const url = 'https://krunker.io/?game=' + game;
  return GAME_URL.test(url) ? url : null;
}

let dataPath = '';
let cached: DashData | null = null;
const MAX_RECENT = 10;

/** A tab name from the game window: plain text, no control characters, at most 80 characters. */
function cleanTitle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let out = '';
  for (const ch of raw) {
    const c = ch.codePointAt(0) ?? 0;
    if (c < 32 || c === 127 || ch === '<' || ch === '>') continue;
    out += ch;
  }
  return out.trim().slice(0, 80);
}

function load(): DashData {
  if (cached) return cached;
  try {
    const raw = JSON.parse(readFileSync(dataPath, 'utf-8')) as Partial<DashData>;
    cached = {
      lastGame: raw.lastGame && typeof raw.lastGame.url === 'string' && GAME_URL.test(raw.lastGame.url) && typeof raw.lastGame.at === 'number' ? { url: raw.lastGame.url, at: raw.lastGame.at } : null,
      recentGames: Array.isArray(raw.recentGames)
        ? raw.recentGames.filter((g): g is RecentGame => !!g && typeof g.url === 'string' && GAME_URL.test(g.url) && typeof g.at === 'number').slice(0, MAX_RECENT)
            .map((g) => ({ url: g.url, title: cleanTitle(g.title), at: g.at }))
        : [],
      favGames: Array.isArray(raw.favGames) ? raw.favGames.filter((f): f is FavoriteGame => !!f && typeof f.name === 'string' && typeof f.url === 'string' && GAME_URL.test(f.url)).slice(0, 30).map((f) => ({ name: f.name.slice(0, 40), url: f.url })) : [],
      favRegions: Array.isArray(raw.favRegions) ? raw.favRegions.filter((r): r is string => typeof r === 'string' && r in REGION_IDS) : [],
      cacheLimitMb: [0, 500, 1000, 2000].includes(raw.cacheLimitMb as number) ? (raw.cacheLimitMb as number) : 0,
    };
  } catch { cached = { ...DEFAULT_DATA, recentGames: [], favGames: [], favRegions: [] }; }
  if (!cached.recentGames.length && cached.lastGame) cached.recentGames = [{ url: cached.lastGame.url, title: '', at: cached.lastGame.at }];
  return cached;
}
function save(): void {
  try { mkdirSync(dirname(dataPath), { recursive: true }); writeFileSync(dataPath, JSON.stringify(load(), null, 2), 'utf-8'); }
  catch (err) { electronLog.warn('[KRH] Could not save the dashboard data:', (err as Error).message); }
}

export function initDashboardData(path: string): void { dataPath = path; cached = null; }

/** Remember the game the player is in (called on every navigation of the game window). */
export function recordGameUrl(url: string): void {
  if (!dataPath || !GAME_URL.test(url)) return;
  const d = load();
  if (d.lastGame?.url === url && d.recentGames[0]?.url === url) return;
  d.lastGame = { url, at: Date.now() };
  const old = d.recentGames.find((g) => g.url === url);
  d.recentGames = [{ url, title: old ? old.title : '', at: d.lastGame.at }, ...d.recentGames.filter((g) => g.url !== url)].slice(0, MAX_RECENT);
  save();
}

/** The game window's tab name (called when it changes): kept for the game that window is in. */
export function recordGameTitle(url: string, title: string): void {
  if (!dataPath || !GAME_URL.test(url)) return;
  const t = cleanTitle(title);
  if (!t) return;
  const d = load();
  const g = d.recentGames.find((x) => x.url === url);
  if (!g || g.title === t) return;
  g.title = t;
  save();
}

export function cacheLimitMb(): number { return dataPath ? load().cacheLimitMb : 0; }

function combo(k: { key: string; ctrl: boolean; shift: boolean; alt: boolean }): string {
  const key = k.key.length === 1 ? k.key.toUpperCase() : k.key;
  return [k.ctrl ? 'Ctrl' : '', k.alt ? 'Alt' : '', k.shift ? 'Shift' : '', key].filter(Boolean).join('+');
}
function cleanName(raw: unknown, max = 40): string {
  if (typeof raw !== 'string') return '';
  return Array.from(raw).filter((c) => c.charCodeAt(0) >= 32).join('').trim().slice(0, max);
}

export function registerExtras(deps: ExtraDeps): void {
  initDashboardData(deps.dataPath);
  const h = ipcMain.handle.bind(ipcMain);

  // ── Diagnostics ──
  const report = async (): Promise<string> => {
    const info = await deps.buildSystemInfo();
    const log = redact(deps.logTail());
    const extra = redact(deps.extraReport());
    return `${info}\n${extra}\n\n===== Recent log (e-mails and tokens hidden) =====\n${log || '(empty)'}\n`;
  };
  // Log viewer (Dashboard > Logs): the log of one day, filtered by topic and search text, e-mails and tokens hidden
  const readTail = (path: string, maxBytes: number): string => {
    const fd = openSync(path, 'r');
    try {
      const size = statSync(path).size;
      const start = Math.max(0, size - maxBytes);
      const buf = Buffer.alloc(size - start);
      readSync(fd, buf, 0, buf.length, start);
      const text = buf.toString('utf-8');
      return start > 0 ? text.slice(text.indexOf('\n') + 1) : text; // drop the cut line at the start
    } finally { closeSync(fd); }
  };
  h('dash:log-list', () => {
    const current = basename(getLogPath());
    let files: string[] = [];
    try { files = readdirSync(dirname(getLogPath())).filter(isLogFileName).sort().reverse(); } catch { /* no folder yet */ }
    return { files, current, filters: LOG_FILTERS };
  });
  h('dash:log-read', (_e, raw: unknown) => {
    const r = (raw ?? {}) as { file?: unknown; filter?: unknown; query?: unknown };
    const name = isLogFileName(r.file) ? r.file : basename(getLogPath());
    try {
      const text = readTail(joinPath(dirname(getLogPath()), name), 3 * 1024 * 1024);
      const f = filterLog(text, filterId(r.filter), typeof r.query === 'string' ? r.query : '');
      return { text: redact(f.lines.join('\n')), total: f.total, matched: f.matched, shown: f.lines.length };
    } catch { return { text: '', total: 0, matched: 0, shown: 0, error: 'Could not read that log.' }; }
  });
  h('dash:diag', async () => ({ text: await report() }));
  h('dash:diag-copy', async () => { deps.copyText(await report()); return true; });

  // ── Performance doctor ──
  h('dash:perf-doctor', async () => deps.perfDoctor());

  // ── Backup and restore (both open a file dialog, restore also asks for confirmation) ──
  h('dash:backup-create', async () => deps.backupCreate());
  h('dash:backup-restore', async () => deps.backupRestore());
  h('dash:copy-text', (_e, text: unknown) => {
    if (typeof text !== 'string' || text.length === 0 || text.length > 20_000) return false;
    deps.copyText(text);
    return true;
  });

  // ── Krunker news ──
  h('dash:news', async (_e, force: unknown) => deps.news(force === true));
  h('dash:news-open', (_e, route: unknown) => {
    if (typeof route !== 'string' || !/^[a-z0-9-]{1,40}$/.test(route)) return false;
    deps.openHubRoute(route);
    return true;
  });

  // ── Userscripts the client switched off because they crashed the game ──
  h('dash:guard-list', () => ({ items: deps.scriptGuard.list() }));
  h('dash:guard-reenable', async (_e, file: unknown) => ({ ok: typeof file === 'string' && file.length < 200 ? await deps.scriptGuard.reenable(file) : false }));
  h('dash:guard-dismiss', (_e, file: unknown) => { if (typeof file === 'string' && file.length < 200) deps.scriptGuard.dismiss(file); return true; });

  // ── Live data (players, clans, Turf Wars, leaderboards, market) ──
  h('dash:live', (_e, kind: unknown, arg: unknown) =>
    typeof kind === 'string' ? liveData(kind as LiveKind, (arg && typeof arg === 'object' ? arg : {}) as Record<string, unknown>) : { ok: false, error: 'Invalid request' });

  // ── Servers ──
  h('dash:servers', async (_e, force: unknown) => {
    const pings = await deps.getPings(force === true);
    const favs = load().favRegions;
    const rows = Object.entries(pings).map(([code, ms]) => ({ code, id: REGION_IDS[code] ?? '', ms, fav: favs.includes(code) }));
    rows.sort((a, b) => Number(b.fav) - Number(a.fav) || a.ms - b.ms);
    const inMatchmaker = deps.getMatchmakerRegions();
    const pick = pickBest(pings, getPingHistory(), new Date().getHours());
    return { rows, matchmakerRegions: inMatchmaker, best: { codes: pick.codes, text: pick.text, usual: pick.rows.map((r) => ({ code: r.code, usual: r.usual })) } };
  });
  // The regions the picker suggests, taken straight into the matchmaker (also starred, so the list shows them)
  h('dash:server-use-best', async () => {
    const pick = pickBest(await deps.getPings(false), getPingHistory(), new Date().getHours());
    const ids = pick.codes.map((c) => REGION_IDS[c]).filter(Boolean);
    if (!ids.length) return { regions: [] as string[], codes: [] as string[] };
    const d = load();
    d.favRegions = pick.codes.slice();
    save();
    deps.setMatchmakerRegions(ids);
    return { regions: ids, codes: pick.codes };
  });
  h('dash:server-fav', (_e, code: unknown) => {
    if (typeof code !== 'string' || !(code in REGION_IDS)) return false;
    const d = load();
    d.favRegions = d.favRegions.includes(code) ? d.favRegions.filter((c) => c !== code) : [...d.favRegions, code];
    save();
    return true;
  });
  h('dash:server-use-favs', (_e, clear: unknown) => {
    const ids = clear === true ? [] : load().favRegions.map((c) => REGION_IDS[c]).filter(Boolean);
    deps.setMatchmakerRegions(ids);
    return { regions: ids };
  });

  // ── Rejoin last game / favourite games ──
  h('dash:games', () => {
    const d = load();
    const cur = deps.currentGameUrl();
    return { last: d.lastGame, recent: d.recentGames, favorites: d.favGames, current: cur && GAME_URL.test(cur) ? cur : null };
  });
  h('dash:game-join', (_e, raw: unknown) => {
    const url = typeof raw === 'string' ? normalizeGameLink(raw) : null;
    if (!url) return { error: 'That is not a Krunker game link.' };
    deps.launchGame(url);
    return { ok: true };
  });
  h('dash:games-clear', () => { const d = load(); d.recentGames = []; d.lastGame = null; save(); return true; });
  h('dash:game-fav-add', (_e, nameRaw: unknown) => {
    const cur = deps.currentGameUrl();
    if (!cur || !GAME_URL.test(cur)) return { error: 'Join a game first, then save it.' };
    const d = load();
    if (d.favGames.length >= 30) return { error: 'You already have 30 favourites.' };
    const name = cleanName(nameRaw) || cur.split('=')[1];
    d.favGames = [...d.favGames.filter((f) => f.url !== cur), { name, url: cur }];
    save();
    return { ok: true };
  });
  h('dash:game-fav-remove', (_e, url: unknown) => {
    const d = load();
    d.favGames = d.favGames.filter((f) => f.url !== url);
    save();
    return true;
  });

  // ── Session history ──
  h('dash:history', () => {
    const s = getStats();
    const row = (r: NonNullable<typeof s.current>) => ({ start: r.start, end: r.end, kills: r.kills, deaths: r.deaths, kd: kd(r), duration: fmtDuration(r.seconds), matches: r.matches, bestStreak: r.bestStreak, topMap: topMap(r), summary: summaryText(r) });
    return {
      current: s.current ? row(s.current) : null,
      recent: s.recent.map(row),
      total: { ...s.total, kd: kd(s.total), duration: fmtDuration(s.total.seconds) },
    };
  });

  // ── Performance coach ──
  h('dash:coach', () => coachView(deps.fpsStatsOn()));
  h('dash:coach-apply', (_e, id: unknown) => { const error = coachApply(id); return error ? { error } : { ok: true }; });
  h('dash:coach-keep', () => coachKeep());
  h('dash:coach-undo', () => coachUndo());

  // ── Userscript updates from the KRH website ──
  h('dash:script-updates', () => ({ mode: deps.scriptUpdateMode(), ...scriptUpdatesView() }));
  h('dash:script-updates-mode', (_e, mode: unknown) => {
    if (mode !== 'off' && mode !== 'ask' && mode !== 'auto') return false;
    deps.setScriptUpdateMode(mode);
    return true;
  });
  h('dash:script-updates-check', async () => {
    const mode = deps.scriptUpdateMode();
    if (mode === 'off') return { off: true, text: 'Script updates are off (Client Settings > Extras > KRH Website).' };
    const s = await checkScriptUpdates(mode, deps.scriptIO());
    if (s.applied) deps.reloadGame();
    const text = s.checked === 0 && s.failed === 0 ? 'No scripts from the KRH website to check yet.'
      : `Checked ${s.checked}: ${s.applied ? s.applied + ' updated, ' : ''}${s.updates ? s.updates + ' waiting for you' : 'nothing else new'}${s.failed ? `, ${s.failed} could not be checked` : ''}.`;
    return { text };
  });
  h('dash:script-update-apply', async (_e, file: unknown) => { const error = await applyScriptUpdate(file, deps.scriptIO()); if (!error) deps.reloadGame(); return error ? { error } : { ok: true }; });
  h('dash:script-update-skip', (_e, file: unknown) => skipScriptUpdate(file));
  h('dash:script-update-undo', (_e, file: unknown) => { const error = undoScriptUpdate(file, deps.scriptIO()); if (!error) deps.reloadGame(); return error ? { error } : { ok: true }; });

  // ── Krunker updated: scripts that stopped working ──
  h('dash:gamewatch', () => {
    const failing = deps.failingScripts();
    const v = watchView(failing.map((f) => f.filename));
    if (!v.banner) return { banner: null };
    const by = new Map(failing.map((f) => [f.filename, f]));
    return { banner: { changedAt: v.banner.changedAt, scripts: v.banner.scripts.map((fn) => ({ filename: fn, name: by.get(fn)?.name ?? fn, detail: (by.get(fn)?.detail ?? '').slice(0, 160) })) } };
  });
  h('dash:gamewatch-dismiss', () => dismissBanner());

  // ── Did that change help? ──
  h('dash:impact', () => recentImpacts(allSessions(), deps.settingsChanges(), Date.now()).map((x) => ({ at: x.at, label: x.label, verdict: x.verdict, text: x.text })));

  // ── Warm-up insight and the weekly card ──
  h('dash:insight', () => warmupInsight(phasesView()));
  h('dash:client-stats', () => clientStatsSnapshot());
  h('dash:weekly-card', (_e, which: unknown) => ({ card: buildCard(allSessions() as CardSession[], Date.now(), which === 'last' ? 'last' : 'this') }));
  const cardPng = (raw: unknown): Buffer | null => {
    if (typeof raw !== 'string' || !raw.startsWith('data:image/png;base64,') || raw.length > 4_000_000) return null;
    const buf = Buffer.from(raw.slice(22), 'base64');
    return buf.length > 100 && buf.subarray(1, 4).toString('latin1') === 'PNG' ? buf : null;
  };
  h('dash:weekly-card-save', (_e, raw: unknown) => {
    const png = cardPng(raw);
    if (!png) return { error: 'The picture was not valid.' };
    try {
      const dir = joinPath(app.getPath('pictures'), 'KRH Client');
      mkdirSync(dir, { recursive: true });
      const file = joinPath(dir, `KRH-week-${new Date().toISOString().slice(0, 10)}.png`);
      writeFileSync(file, png);
      shell.showItemInFolder(file);
      return { ok: true, file };
    } catch (err) { return { error: 'Could not save: ' + (err as Error).message }; }
  });
  h('dash:weekly-card-copy', (_e, raw: unknown) => {
    const png = cardPng(raw);
    if (!png) return { error: 'The picture was not valid.' };
    const img = nativeImage.createFromBuffer(png);
    if (img.isEmpty()) return { error: 'The picture was not valid.' };
    clipboard.writeImage(img);
    return { ok: true };
  });
  h('dash:weekly-card-discord', async (_e, raw: unknown, text: unknown) => {
    const png = cardPng(raw);
    if (!png) return { error: 'The picture was not valid.' };
    const msg = typeof text === 'string' ? text.slice(0, 200) : 'My week in Krunker';
    const r = await postToDiscord(deps.discordWebhook(), msg, { name: 'krh-week.png', data: png, mime: 'image/png' });
    return r.ok ? { ok: true } : { error: r.error || 'Could not send.' };
  });

  // ── Game profiles (the Krunker settings snapshots from Settings > General > Settings Profiles) ──
  h('dash:profiles', () => ({ names: deps.profiles() }));
  h('dash:profile-save', async (_e, name: unknown) => {
    const n = cleanName(name, 60);
    if (!n) return { error: 'Type a profile name first.' };
    return (await deps.saveProfile(n)) ? { ok: true } : { error: 'Open Krunker first: its settings can only be read from the game.' };
  });
  h('dash:profile-apply', async (_e, name: unknown) => {
    const n = cleanName(name, 60);
    return (await deps.applyProfile(n)) ? { ok: true } : { error: 'Open Krunker first: a profile is applied through the game.' };
  });
  h('dash:profile-delete', (_e, name: unknown) => deps.deleteProfile(cleanName(name, 60)));
  h('dash:low-end', () => { deps.applyLowEndAndRestart(); return true; });

  // ── Updates and what's new ──
  h('dash:updates', async () => {
    try {
      const d = await deps.diagnoseUpdates();
      return { current: deps.version, latest: d.latest, available: d.available, report: d.report, logTail: d.logTail };
    } catch (err) {
      electronLog.warn('[KRH] Update check failed:', (err as Error).message);
      return { current: deps.version, latest: null, available: false, report: 'The update check failed: ' + (err as Error).message, logTail: '' };
    }
  });
  h('dash:changelog', async () => {
    const md = await deps.fetchChangelog(deps.version);
    return { html: md ? renderMarkdown(md, { links: false }) : '' };
  });

  // ── Keybind overview ──
  h('dash:keybinds', () => ({
    rows: Object.entries(deps.keybinds())
      .filter(([k]) => k in KEYBIND_LABELS)
      .map(([k, v]) => ({ label: KEYBIND_LABELS[k], combo: combo(v) })),
  }));

  // ── Cache size and the automatic limit ──
  h('dash:cache-info', async () => ({ bytes: await deps.cacheSizeBytes(), limitMb: load().cacheLimitMb }));
  h('dash:cache-limit', (_e, mb: unknown) => {
    if (![0, 500, 1000, 2000].includes(mb as number)) return false;
    load().cacheLimitMb = mb as number;
    save();
    return true;
  });
}
