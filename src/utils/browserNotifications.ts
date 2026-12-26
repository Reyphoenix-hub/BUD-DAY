import type { AppNotification } from '@/src/types';

export type BrowserNotificationSupport =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied';

export function getBrowserNotificationStatus(): BrowserNotificationSupport {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const perm = Notification.permission;
  if (perm === 'granted') return 'granted';
  if (perm === 'denied') return 'denied';
  return 'default';
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationSupport> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    if (result === 'granted') return 'granted';
    if (result === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'denied';
  }
}

/**
 * Dispatches an active-tab browser notification if permission is already granted.
 * Does NOT claim background/closed-app push capability.
 */
export function showActiveBrowserNotification(
  notification: AppNotification,
  onClick?: () => void
): boolean {
  if (getBrowserNotificationStatus() !== 'granted') return false;
  try {
    const instance = new Notification(notification.title, {
      body: notification.description,
      tag: notification.id,
    });
    if (onClick) {
      instance.onclick = () => {
        try {
          window.focus();
        } catch {
          // Ignore focus restrictions
        }
        onClick();
        instance.close();
      };
    }
    return true;
  } catch {
    return false;
  }
}
