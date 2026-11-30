// Shared clocks for real user scroll input. The chat follow logic uses them
// to tell a user scroll from programmatic pins and from scroll anchoring
// (content-visibility conversions and async card growth move scrollTop with
// no user intent). Scrolling itself is native; nothing here animates.

// A user-driven upward move that stops parked above the exact bottom detaches
// follow after this quiet window (streaming flushes re-glue first while the
// turn is actively emitting; an idle read settles into detached mode).
export const READING_SETTLE_MS = 150;

// Timestamped by pointer/touch input and by coalesced scroll reads that
// classify a real departure from the live edge (movedUp && !atLiveEdge).
// Follow pins move down, so their own programmatic scroll events never
// register here — a pin that counted as user scrolling would block the next
// pin, and active streaming growth would starve the follower itself.
let lastUserGestureMs = -Infinity;

export function noteUserGesture(): void {
  lastUserGestureMs = performance.now();
}

export function userGestureRecent(withinMs: number): boolean {
  return performance.now() - lastUserGestureMs < withinMs;
}

// Timestamped only by real input events (wheel/pointer/touch). A scrollTop
// delta alone cannot distinguish the user from scroll anchoring: a card above
// the viewport converting from its content-visibility estimate, or growing
// taller after async markdown, moves scrollTop with no user intent. Those
// corrections must not stamp the gesture clock or detach follow.
let lastUserInputMs = -Infinity;

export function noteUserInput(): void {
  lastUserInputMs = performance.now();
}

export function userInputRecent(withinMs: number): boolean {
  return performance.now() - lastUserInputMs < withinMs;
}

// Tests (and window blur) release the input clock so a stale gesture cannot
// classify unrelated scroll deltas.
export function endUserInput(): void {
  lastUserInputMs = -Infinity;
}

// Rejoining the live edge is a deliberate re-attach: release the post-gesture
// hold right away so the next streaming flush glues immediately instead of
// waiting out the window while the user is already parked at the bottom.
export function endUserGesture(): void {
  lastUserGestureMs = -Infinity;
}

// Reduced motion and jsdom skip the progressive history pipeline (tail-first
// hydration, pre-warm and the settle wait) and render the full list at once.
export function prefersInstantScroll() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return true;
  return false;
}
