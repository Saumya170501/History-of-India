// Evidence panel dock. Collapsed is a pill, compact is a small card,
// expanded is the full archive. The map keeps its width until expanded.

export const PANEL_STATES = ['collapsed', 'compact', 'expanded'];
export const PANEL_CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
export const PANEL_STORAGE_KEY = 'history-of-india-evidence-panel';

export function defaultPanelMemory(isPhone = false) {
  return {
    state: isPhone ? 'collapsed' : 'compact',
    corner: 'bottom-right',
    width: 420,
    compactHeight: 440,
    lastOpen: 'compact',
  };
}

export function growPanel(state) {
  if (state === 'collapsed') return 'compact';
  return 'expanded';
}

export function shrinkPanel(state) {
  if (state === 'expanded') return 'compact';
  return 'collapsed';
}

export function togglePanel(state, lastOpen = 'compact') {
  if (state === 'collapsed') return lastOpen === 'expanded' ? 'expanded' : 'compact';
  return 'collapsed';
}

// A map click opens a closed panel to the compact summary. An open panel stays put.
export function openForSelection(state) {
  if (state === 'collapsed') return 'compact';
  return state === 'expanded' ? 'expanded' : 'compact';
}

export function panelReservesMap(state) {
  return state === 'expanded';
}

export function pillLabel(count) {
  const n = Number(count) || 0;
  if (!n) return 'Evidence';
  return `Evidence · ${n} ${n === 1 ? 'polity' : 'polities'}`;
}

export function nearestCorner(x, y, width, height) {
  const col = x < width / 2 ? 'left' : 'right';
  const row = y < height / 2 ? 'top' : 'bottom';
  return `${row}-${col}`;
}

export function cycleCorner(corner, direction = 1) {
  const index = Math.max(0, PANEL_CORNERS.indexOf(corner));
  const next = index + (direction < 0 ? -1 : 1);
  return PANEL_CORNERS[(next + PANEL_CORNERS.length) % PANEL_CORNERS.length];
}

export function panelLimits(viewportWidth, viewportHeight, { timeline = 188, header = 80 } = {}) {
  const maxWidth = Math.max(300, Math.min(640, Math.round(viewportWidth * 0.46)));
  const maxHeight = Math.max(220, Math.round(viewportHeight - header - timeline - 24));
  return { minWidth: 300, maxWidth, minHeight: 220, maxHeight };
}

export function clampPanelSize(width, height, limits = {}) {
  const { minWidth = 300, maxWidth = 640, minHeight = 220, maxHeight = 640 } = limits;
  const w = Number.isFinite(Number(width)) ? Number(width) : minWidth;
  const h = Number.isFinite(Number(height)) ? Number(height) : minHeight;
  const hiW = Math.max(minWidth, maxWidth);
  const hiH = Math.max(minHeight, maxHeight);
  return {
    width: Math.round(Math.min(hiW, Math.max(minWidth, w))),
    height: Math.round(Math.min(hiH, Math.max(minHeight, h))),
  };
}

export function resizedWidth(startWidth, deltaX, { fromRightEdge = true } = {}) {
  return fromRightEdge ? startWidth - deltaX : startWidth + deltaX;
}

export function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.isContentEditable);
}

export function panelKeyAction(key, { typing = false, dialogOpen = false, state = 'compact', lastOpen = 'compact' } = {}) {
  if (typing || dialogOpen || !PANEL_STATES.includes(state)) return null;
  if (key === 'e' || key === 'E') return togglePanel(state, lastOpen);
  if (key === 'Escape') {
    const next = shrinkPanel(state);
    return next === state ? null : next;
  }
  return null;
}

export function readPanelMemory(storage, fallback = defaultPanelMemory(false)) {
  const safe = { ...defaultPanelMemory(false), ...fallback, lastOpen: fallback.lastOpen === 'expanded' ? 'expanded' : 'compact' };
  try {
    const raw = storage?.getItem(PANEL_STORAGE_KEY);
    if (!raw) return safe;
    const data = JSON.parse(raw);
    const state = PANEL_STATES.includes(data.state) ? data.state : safe.state;
    const corner = PANEL_CORNERS.includes(data.corner) ? data.corner : safe.corner;
    const size = clampPanelSize(data.width, data.compactHeight, {
      minWidth: 300, maxWidth: 640, minHeight: 220, maxHeight: 720,
    });
    const lastOpen = data.lastOpen === 'expanded' ? 'expanded' : 'compact';
    return { state, corner, width: size.width, compactHeight: size.height, lastOpen };
  } catch {
    return safe;
  }
}

export function writePanelMemory(storage, memory) {
  try {
    storage?.setItem(PANEL_STORAGE_KEY, JSON.stringify({
      state: memory.state,
      corner: memory.corner,
      width: memory.width,
      compactHeight: memory.compactHeight,
      lastOpen: memory.lastOpen === 'expanded' ? 'expanded' : 'compact',
    }));
  } catch {
    // A full or blocked store should not stop the panel from moving.
  }
}
