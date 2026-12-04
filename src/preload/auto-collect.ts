// ── Auto-collect after a match (Settings > Matchmaker) ──
// When the end screen of a match comes up, optionally click "Collect Rewards" (craftables) and claim the double XP
// bonus. Both are plain clicks on Krunker's own buttons; nothing is sent by the client itself.
import { ipcRenderer } from 'electron';

const WAIT_MS = 6000;
const POLL_MS = 200;
const GRACE_MS = 3000;
const CONFIRM_DELAY_MS = 400;
const CONFIRM_WAIT_MS = 3000;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

function visible(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const e = el as HTMLElement;
  return e.offsetParent !== null || (e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
}

async function collect(endUI: HTMLElement, rewards: boolean, doubleXp: boolean): Promise<void> {
  const open = (): boolean => endUI.style.display !== 'none';
  const deadline = Date.now() + WAIT_MS;

  while (rewards && open() && Date.now() < deadline) {
    const btn = document.querySelector('#collectRewardsButtonContainer button.collect-rewards-button') as HTMLButtonElement | null;
    if (visible(btn) && !btn.disabled && btn.getAttribute('aria-disabled') !== 'true') {
      btn.click();
      await sleep(GRACE_MS);
      break;
    }
    await sleep(POLL_MS);
  }

  if (!doubleXp) return;
  let dxp = document.getElementById('doubleXPButton');
  while (open() && !visible(dxp) && Date.now() < deadline) {
    await sleep(POLL_MS);
    dxp = document.getElementById('doubleXPButton');
  }
  if (!open() || !visible(dxp)) return;
  dxp.click();

  const started = Date.now();
  await sleep(CONFIRM_DELAY_MS);
  while (open() && Date.now() - started < CONFIRM_WAIT_MS) {
    const confirm = Array.from(document.querySelectorAll('.button.dxp-btn') as NodeListOf<HTMLElement>)
      .find((b) => (b.textContent || '').trim().toLowerCase() === 'nice!' && visible(b));
    if (confirm) { confirm.click(); break; }
    await sleep(POLL_MS);
  }
}

export function initAutoCollect(): void {
  const attach = (): boolean => {
    const endUI = document.getElementById('endUI');
    if (!endUI) return false;
    let played = false;
    let shown = endUI.style.display !== 'none';
    let busy = false;
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) played = true; });
    new MutationObserver(() => {
      const up = endUI.style.display !== 'none';
      if (up === shown) return;
      shown = up;
      if (!up || !played) return;
      played = false;
      if (busy) return;
      busy = true;
      ipcRenderer.invoke('get-config', 'matchmaker')
        .then((mm: { collectRewards?: boolean; collectDoubleXp?: boolean } | undefined) => {
          if (!mm || (!mm.collectRewards && !mm.collectDoubleXp)) return;
          return collect(endUI, !!mm.collectRewards, !!mm.collectDoubleXp);
        })
        .catch(() => { /* config unreadable: do nothing */ })
        .finally(() => { busy = false; });
    }).observe(endUI, { attributes: true, attributeFilter: ['style'] });
    return true;
  };
  if (attach()) return;
  let tries = 0;
  const poll = setInterval(() => { if (attach() || ++tries > 60) clearInterval(poll); }, 500);
}
