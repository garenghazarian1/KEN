// A tap on the top-bar placeholder asks the Services menu to open. The menu may
// mount before or after that tap, so the ask goes to a mounted menu at once, or
// waits for the next menu that mounts.
let requested = false;
const listeners = new Set();

export function requestServicesOpen() {
  if (listeners.size) {
    listeners.forEach((open) => open());
    return;
  }
  requested = true;
}

export function takeServicesOpen() {
  const value = requested;
  requested = false;
  return value;
}

export function onServicesOpen(open) {
  listeners.add(open);
  return () => listeners.delete(open);
}
