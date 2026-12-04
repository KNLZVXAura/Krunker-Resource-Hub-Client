import { Notification } from 'electron';

/**
 * Every desktop notification of the client goes through here. They are OFF unless the user switches on
 * "Desktop notifications" (Settings > Extras), so the client never asks the operating system for notification
 * permission on its own (macOS shows a permission prompt the first time an app posts one).
 * While off, a short in-game toast is shown instead when a game is on screen and the caller asked for one.
 */
let isEnabled: () => boolean = () => false;
let toast: (message: string) => void = () => { /* set by initNotify */ };

export function initNotify(enabled: () => boolean, toastGame: (message: string) => void): void {
  isEnabled = enabled;
  toast = toastGame;
}

export interface NotifyOptions {
  onClick?: () => void;
  /** Show a one-line in-game toast when system notifications are off (default true). */
  toastFallback?: boolean;
}

export function notify(title: string, body: string, opts: NotifyOptions = {}): void {
  try {
    if (isEnabled() && Notification.isSupported()) {
      const n = new Notification({ title, body, silent: true });
      if (opts.onClick) n.on('click', opts.onClick);
      n.show();
      return;
    }
    if (opts.toastFallback !== false) toast(`${title}: ${body.split('\n')[0]}`);
  } catch { /* a notification must never break the client */ }
}
