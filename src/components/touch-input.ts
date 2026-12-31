/**
 * The interactive playground, unlike gallery films, accepts real input.
 * On some WebKit touch streams the compatibility click stops arriving after
 * a cancelled gesture. Normalize short, completed taps here, not in every
 * component. Never turn a drag, pinch, scroll or cancellation into a click.
 */
type Contact = {
  touchId: number;
  pointerId: number;
  target: Element;
  action: HTMLElement | null;
  x: number;
  y: number;
  lastX: number;
  lastY: number;
  scrollX: number;
  scrollY: number;
  since: number;
  moved: boolean;
  ended: boolean;
  cancelled: boolean;
  clicked: boolean;
  // Only the actual component's surface receives missing pointer events.
  surface: boolean;
  synthetic: boolean;
  nativeMove?: { x: number; y: number };
};
type Down = { id: number; target: Element; x: number; y: number; at: number };
type Activation = { action: HTMLElement; x: number; y: number; at: number };
type MouseTap = Pick<Contact, "action" | "clicked" | "lastX" | "lastY"> & {
  x: number; y: number; since: number; moved: boolean;
};

const TAP_SLOP = 8; // CSS pixels, not device pixels.
const TAP_TIME = 600;
const DUPLICATE_TIME = 850;
const ACTIVATION_REQUIRED = "[data-copy], .copy, .hoop-choose, .td-choose, .hoop-reset, .key-head button:nth-child(3)";
const CLIPBOARD = "[data-copy], .copy, .key-head button:nth-child(3)";
let nextSyntheticId = 1_000_000;

function asElement(target: EventTarget | null): Element | null {
  return target instanceof Element ? target : null;
}

/** Restrict click normalization to local, ordinary controls. Text fields,
 * range sliders, links and external form submissions keep their browser behavior. */
function actionFor(target: EventTarget | null, scope: HTMLElement): HTMLElement | null {
  const node = asElement(target);
  if (!node || !scope.contains(node)) return null;
  const button = node.closest("button");
  if (button instanceof HTMLButtonElement && (!button.form || button.type === "button" || !!button.closest(".model-add-form, .dev-terminal-form"))) {
    return isEnabled(button, scope) ? button : null;
  }
  const input = node.closest("input") ?? node.closest("label")?.control;
  if (input instanceof HTMLInputElement && (input.type === "checkbox" || input.type === "radio")) {
    return isEnabled(input, scope) ? input : null;
  }
  // A few parts use non-button interaction surfaces (tree rows, command
  // options, editable phrases). They must recover the same lost tap as
  // buttons, without intercepting text input, selection, or arbitrary divs.
  const surface = node.closest<HTMLElement>(".fx-row, .palette [role=option], .edits-one");
  if (surface && isEnabled(surface, scope)) return surface;
  if (node instanceof HTMLElement && node.matches(".invite-box") && isEnabled(node, scope)) return node;
  return null;
}

function isEnabled(element: HTMLElement, scope: HTMLElement) {
  return element.isConnected && scope.contains(element)
    && !element.matches(":disabled, [aria-disabled='true']")
    && !element.closest("[inert], [hidden]");
}

export function installPreviewTouchInput(scope: HTMLElement, report?: (message: string) => void) {
  let contact: Contact | null = null;
  let down: Down | null = null;
  let recent: Activation[] = [];
  let pending: Contact[] = [];
  let mouse: MouseTap | null = null;
  let pendingMouse: MouseTap[] = [];
  let lastTouchEnd = -Infinity;
  const timers = new Set<number>();
  const log = (message: string) => report?.(message);
  const label = (element: HTMLElement | null) => element
    ? (element.getAttribute("aria-label") || element.textContent?.trim() || element.className).slice(0, 34)
    : "gesture";
  const prune = () => { recent = recent.filter(entry => performance.now() - entry.at < DUPLICATE_TIME); };

  // If WebKit delivers touch events but drops a pointer event, keep the old
  // pointer identity and dispatch to its actual capture owner (or the original
  // contact target). A React handler can then finish/cancel its own gesture.
  function pointer(c: Contact, type: string, x: number, y: number) {
    if (!c.surface || typeof window.PointerEvent !== "function") return;
    let receiver: Element | null = c.target.isConnected ? c.target : c.action;
    if (!receiver || !scope.contains(receiver)) return;
    for (let ancestor: Element | null = receiver; ancestor && scope.contains(ancestor); ancestor = ancestor.parentElement) {
      if (ancestor.hasPointerCapture?.(c.pointerId)) { receiver = ancestor; break; }
    }
    receiver.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, composed: true, pointerType: "touch",
      pointerId: c.pointerId, isPrimary: true, clientX: x, clientY: y,
      button: type === "pointerdown" || type === "pointerup" ? 0 : -1,
      buttons: type === "pointerdown" || type === "pointermove" ? 1 : 0,
    }));
    log("recovered " + type);
  }
  function markMovement(c: Contact, x: number, y: number) {
    if (Math.hypot(x - c.x, y - c.y) > TAP_SLOP
        || Math.abs(window.scrollX - c.scrollX) > TAP_SLOP
        || Math.abs(window.scrollY - c.scrollY) > TAP_SLOP) c.moved = true;
    c.lastX = x;
    c.lastY = y;
  }
  function abandon() {
    const c = contact;
    contact = null;
    down = null;
    mouse = null;
    if (c && !c.ended) pointer(c, "pointercancel", c.lastX, c.lastY);
  }
  function nativePointer(event: PointerEvent) {
    if (!event.isTrusted) return;
    if (event.pointerType !== "touch") {
      // Real mouse/pen interaction must never be mistaken for a late
      // compatibility click. Keyboard input is handled separately.
      if (event.type === "pointerdown") recent = [];
      return;
    }
    const target = asElement(event.target);
    if (event.type === "pointerdown" && event.isPrimary && target) {
      if (contact?.synthetic && !contact.ended && performance.now() - contact.since < 100
          && Math.hypot(event.clientX - contact.x, event.clientY - contact.y) <= 4) {
        event.stopImmediatePropagation(); return;
      }
      // Clear a stale contact before the new native down reaches the child.
      if (contact) abandon();
      down = { id: event.pointerId, target, x: event.clientX, y: event.clientY, at: performance.now() };
      log("native pointerdown");
      return;
    }
    const c = contact;
    if (!c || !event.isPrimary) return;
    if (c.synthetic) {
      // A delayed native pointer in a recovered stream must not create
      // a second contact, move or release in the component.
      event.stopImmediatePropagation();
      return;
    }
    if (event.pointerId !== c.pointerId) return;
    if (event.type === "pointermove") c.nativeMove = { x: event.clientX, y: event.clientY };
    else if (event.type === "pointerup" || event.type === "pointercancel") {
      c.ended = true;
      c.cancelled = event.type === "pointercancel";
      log("native " + event.type);
    }
    markMovement(c, event.clientX, event.clientY);
  }
  function start(event: TouchEvent) {
    if (!event.isTrusted) return;
    if (event.touches.length !== 1 || event.changedTouches.length !== 1) { abandon(); return; }
    const touch = event.changedTouches[0];
    const target = asElement(touch.target);
    if (!target || !scope.contains(target)) { abandon(); return; }
    // If the last terminal event never arrived, first unwind that contact.
    const before = down;
    if (contact) abandon();
    const matched = before && performance.now() - before.at < 500
      && Math.hypot(touch.clientX - before.x, touch.clientY - before.y) <= 4
      && (target === before.target || target.contains(before.target) || before.target.contains(target));
    down = null;
    const surface = !!target.closest(".part");
    const c: Contact = {
      touchId: touch.identifier, pointerId: matched ? before.id : ++nextSyntheticId,
      target, action: actionFor(target, scope), x: touch.clientX, y: touch.clientY,
      lastX: touch.clientX, lastY: touch.clientY, scrollX: window.scrollX, scrollY: window.scrollY,
      since: performance.now(), moved: false, ended: false, cancelled: false, clicked: false,
      surface, synthetic: !matched,
    };
    contact = c;
    log("touchstart " + label(c.action));
    if (surface && c.synthetic) pointer(c, "pointerdown", c.x, c.y);
  }
  function move(event: TouchEvent) {
    const c = contact;
    if (!event.isTrusted || !c) return;
    if (event.touches.length !== 1) { abandon(); return; }
    const t = Array.from(event.changedTouches).find(t => t.identifier === c.touchId);
    if (!t) return;
    markMovement(c, t.clientX, t.clientY);
    const m = c.nativeMove;
    if (!c.ended && (!m || Math.hypot(t.clientX - m.x, t.clientY - m.y) > 1)) {
      pointer(c, "pointermove", t.clientX, t.clientY);
    }
    c.nativeMove = undefined;
  }
  function dispatchClick(c: Pick<Contact, "action" | "clicked" | "lastX" | "lastY">) {
    const action = c.action;
    if (!action || c.clicked || !isEnabled(action, scope)) return;
    prune();
    recent.push({ action, x: c.lastX, y: c.lastY, at: performance.now() });
    c.clicked = true;
    // detail: 1 is important: components that separately act on touch release
    // (e.g. DateRange) must recognize this as a pointer click, not keyboard.
    action.dispatchEvent(new MouseEvent("click", {
      bubbles: true, cancelable: true, composed: true, view: window,
      detail: 1, button: 0, clientX: c.lastX, clientY: c.lastY,
    }));
    log("activated " + label(action));
  }
  function end(event: TouchEvent) {
    const c = contact;
    if (!event.isTrusted || !c) return;
    const t = Array.from(event.changedTouches).find(t => t.identifier === c.touchId);
    if (!t) return;
    contact = null;
    down = null;
    lastTouchEnd = performance.now();
    markMovement(c, t.clientX, t.clientY);
    const cancelled = c.cancelled || event.type === "touchcancel";
    if (!c.ended) pointer(c, cancelled ? "pointercancel" : "pointerup", c.lastX, c.lastY);
    if (cancelled || c.moved || event.touches.length !== 0 || performance.now() - c.since > TAP_TIME
        || !c.action || c.clicked || !isEnabled(c.action, scope)) {
      // Some mobile engines send a compatibility click after a moved or
      // cancelled contact. It must not accidentally play/dismiss a card.
      if ((cancelled || c.moved) && c.action) {
        prune();
        recent.push({ action: c.action, x: c.lastX, y: c.lastY, at: performance.now() });
      }
      log(cancelled ? "touchcancel" : "touchend (gesture)");
      return;
    }
    const hit = actionFor(document.elementFromPoint(c.lastX, c.lastY), scope);
    // If a different actual button moved under the finger, never activate it
    // (nor the old one). Some animated descendants move slightly on :active.
    if (hit && hit !== c.action) return;
    log("touchend " + label(c.action));
    // Chromium's clipboard permission requires its trusted click even when
    // the replacement is dispatched during an active user gesture. Native
    // Chromium tap clicks survive the cancellation sequence; leave clipboard
    // controls on that path. WebKit accepts the synchronous replacement.
    if (c.action.matches(CLIPBOARD) && /Chrome|Chromium|CriOS|Edg\//.test(navigator.userAgent)) return;
    if (event.cancelable && !event.defaultPrevented) {
      // A short completed touch is already an actual user action. Replacing
      // the optional compatibility click avoids the once-then-dead Safari
      // behavior with no activation delay. Scrolling/pinch are not prevented.
      event.preventDefault();
      dispatchClick(c);
    } else if (!event.defaultPrevented) {
      // Rare non-cancelable touchend: let a normal click win first. A file
      // picker/clipboard action must run in the trusted user-gesture turn,
      // never in the delayed fallback.
      if (c.action.matches(ACTIVATION_REQUIRED)) return;
      pending.push(c);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        pending = pending.filter(entry => entry !== c);
        dispatchClick(c);
      }, 140);
      timers.add(timer);
    }
  }
  function click(event: MouseEvent) {
    if (!event.isTrusted || event.detail === 0) return;
    const action = actionFor(event.target, scope);
    if (!action) return;
    prune();
    const i = recent.findIndex(entry => entry.action === action
      && Math.hypot(event.clientX - entry.x, event.clientY - entry.y) <= 24);
    if (i >= 0) {
      recent.splice(i, 1);
      event.preventDefault();
      event.stopImmediatePropagation();
      log("duplicate click ignored");
      return;
    }
    if (contact?.action === action) contact.clicked = true;
    const delayed = pending.find(entry => entry.action === action && !entry.clicked);
    if (delayed) {
      delayed.clicked = true;
      pending = pending.filter(entry => entry !== delayed);
    }
    const physical = pendingMouse.find(entry => entry.action === action && !entry.clicked);
    if (physical) {
      physical.clicked = true;
      pendingMouse = pendingMouse.filter(entry => entry !== physical);
    }
    log("native click " + label(action));
  }
  // The same WebKit cancellation bug can also suppress a physical trackpad
  // click while still delivering mousedown/mouseup. Let healthy mouse clicks
  // behave normally; recover only an absent click after a complete short press.
  function mouseDown(event: MouseEvent) {
    if (!event.isTrusted || event.button !== 0 || contact || performance.now() - lastTouchEnd < 100) return;
    if ((event as MouseEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } }).sourceCapabilities?.firesTouchEvents) return;
    const action = actionFor(event.target, scope);
    if (!action) return;
    recent = recent.filter(entry => entry.action !== action);
    mouse = { action, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, since: performance.now(), clicked: false, moved: false };
    log("native mousedown");
  }
  function mouseMove(event: MouseEvent) {
    if (!mouse || !event.isTrusted) return;
    if (Math.hypot(event.clientX - mouse.x, event.clientY - mouse.y) > TAP_SLOP) mouse.moved = true;
  }
  function mouseUp(event: MouseEvent) {
    if (!event.isTrusted || !mouse) return;
    const c = mouse;
    mouse = null;
    c.lastX = event.clientX;
    c.lastY = event.clientY;
    if (event.button !== 0 || c.moved || Math.hypot(c.lastX - c.x, c.lastY - c.y) > TAP_SLOP
        || performance.now() - c.since > TAP_TIME || !c.action || actionFor(event.target, scope) !== c.action) return;
    if (c.action.matches(ACTIVATION_REQUIRED)) return;
    pendingMouse.push(c);
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      pendingMouse = pendingMouse.filter(entry => entry !== c);
      if (!c.clicked) { log("recovered mouse click"); dispatchClick(c); }
    }, 100);
    timers.add(timer);
  }
  function keyboard() { recent = []; }
  function hidden() { if (document.hidden) abandon(); }

  const types = ["pointerdown", "pointermove", "pointerup", "pointercancel"] as const;
  for (const type of types) scope.addEventListener(type, nativePointer, true);
  // Native touchstart must reach Demo's takeover handler before we recover a
  // missing pointerdown. These handlers run after descendant capture/bubble.
  scope.addEventListener("touchstart", start, { passive: true });
  scope.addEventListener("touchmove", move, { passive: true });
  scope.addEventListener("touchend", end, { passive: false });
  scope.addEventListener("touchcancel", end, { passive: true });
  scope.addEventListener("click", click, true);
  scope.addEventListener("keydown", keyboard, true);
  scope.addEventListener("mousedown", mouseDown, true);
  window.addEventListener("mousemove", mouseMove, true);
  window.addEventListener("mouseup", mouseUp, true);
  window.addEventListener("blur", abandon);
  window.addEventListener("pagehide", abandon);
  document.addEventListener("visibilitychange", hidden);
  return () => {
    for (const type of types) scope.removeEventListener(type, nativePointer, true);
    scope.removeEventListener("touchstart", start);
    scope.removeEventListener("touchmove", move);
    scope.removeEventListener("touchend", end);
    scope.removeEventListener("touchcancel", end);
    scope.removeEventListener("click", click, true);
    scope.removeEventListener("keydown", keyboard, true);
    scope.removeEventListener("mousedown", mouseDown, true);
    window.removeEventListener("mousemove", mouseMove, true);
    window.removeEventListener("mouseup", mouseUp, true);
    window.removeEventListener("blur", abandon);
    window.removeEventListener("pagehide", abandon);
    document.removeEventListener("visibilitychange", hidden);
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
    contact = null;
    pending = [];
    pendingMouse = [];
    mouse = null;
    recent = [];
  };
}
