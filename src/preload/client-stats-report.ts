// ── Client Stats reporting ──
// Tells the main process which Krunker account is signed in (to count time per account) and when the game does not
// hold the mouse (the only moments a disk save is safe, because a blocking write would delay input).
import { ipcRenderer } from 'electron';

const ACCOUNT_POLL_MS = 5000;

export function initClientStatsReport(): void {
  let reported: string | null = null;
  const reportAccount = (): void => {
    let name = '';
    try { name = window.localStorage.getItem('krunker_username') || ''; } catch { /* storage unavailable */ }
    if (name === reported) return;
    reported = name;
    ipcRenderer.send('client-stats-account', name);
  };
  const reportMouse = (): void => { ipcRenderer.send('client-stats-mouse-free', !document.pointerLockElement); };
  reportAccount();
  setInterval(reportAccount, ACCOUNT_POLL_MS);
  reportMouse();
  document.addEventListener('pointerlockchange', reportMouse);
}
