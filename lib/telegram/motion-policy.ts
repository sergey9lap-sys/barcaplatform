// Decorative motion is opt-in. Do not prefetch the animation catalogue.
export const MOTION_EVENT = 'bv:motion-settings';
export const MOTION_KEY = 'bv:motion-enabled:v1';
export function motionAllowed(enabled:boolean, reduced:boolean, saveData:boolean, visible:boolean) {
  return enabled && !reduced && !saveData && visible;
}
export function setMotionEnabled(enabled:boolean) {
  try { localStorage.setItem(MOTION_KEY, enabled ? '1' : '0'); } catch {}
  window.dispatchEvent(new Event(MOTION_EVENT));
}
