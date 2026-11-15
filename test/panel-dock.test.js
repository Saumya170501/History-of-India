import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPanelSize,
  cycleCorner,
  defaultPanelMemory,
  growPanel,
  isTypingTarget,
  nearestCorner,
  openForSelection,
  panelKeyAction,
  panelReservesMap,
  pillLabel,
  readPanelMemory,
  resizedWidth,
  shrinkPanel,
  togglePanel,
  writePanelMemory,
} from '../src/panel-dock.js';

test('the evidence panel grows, shrinks, and toggles without skipping a state', () => {
  assert.equal(growPanel('collapsed'), 'compact');
  assert.equal(growPanel('compact'), 'expanded');
  assert.equal(growPanel('expanded'), 'expanded');
  assert.equal(shrinkPanel('expanded'), 'compact');
  assert.equal(shrinkPanel('compact'), 'collapsed');
  assert.equal(shrinkPanel('collapsed'), 'collapsed');
  assert.equal(togglePanel('collapsed', 'compact'), 'compact');
  assert.equal(togglePanel('collapsed', 'expanded'), 'expanded');
  assert.equal(togglePanel('expanded', 'expanded'), 'collapsed');
  assert.equal(togglePanel('compact'), 'collapsed');
});

test('a map selection opens a closed panel to compact and leaves an open one', () => {
  assert.equal(openForSelection('collapsed'), 'compact');
  assert.equal(openForSelection('compact'), 'compact');
  assert.equal(openForSelection('expanded'), 'expanded');
  assert.equal(panelReservesMap('collapsed'), false);
  assert.equal(panelReservesMap('compact'), false);
  assert.equal(panelReservesMap('expanded'), true);
});

test('E toggles the panel and Escape shrinks one step, except while typing or in a dialog', () => {
  assert.equal(panelKeyAction('e', { state: 'collapsed', lastOpen: 'compact' }), 'compact');
  assert.equal(panelKeyAction('E', { state: 'compact', lastOpen: 'compact' }), 'collapsed');
  assert.equal(panelKeyAction('Escape', { state: 'expanded' }), 'compact');
  assert.equal(panelKeyAction('Escape', { state: 'compact' }), 'collapsed');
  assert.equal(panelKeyAction('Escape', { state: 'collapsed' }), null);
  assert.equal(panelKeyAction('e', { state: 'collapsed', typing: true }), null);
  assert.equal(panelKeyAction('Escape', { state: 'expanded', dialogOpen: true }), null);
  assert.equal(panelKeyAction('k', { state: 'compact' }), null);
  assert.equal(isTypingTarget({ tagName: 'INPUT' }), true);
  assert.equal(isTypingTarget({ tagName: 'BUTTON' }), false);
});

test('the pill names the polity count and a drag snaps to the nearest corner', () => {
  assert.equal(pillLabel(0), 'Evidence');
  assert.equal(pillLabel(1), 'Evidence · 1 polity');
  assert.equal(pillLabel(12), 'Evidence · 12 polities');
  assert.equal(nearestCorner(20, 30, 1000, 800), 'top-left');
  assert.equal(nearestCorner(900, 40, 1000, 800), 'top-right');
  assert.equal(nearestCorner(880, 700, 1000, 800), 'bottom-right');
  assert.equal(nearestCorner(40, 640, 1000, 800), 'bottom-left');
  assert.equal(cycleCorner('bottom-right', 1), 'bottom-left');
  assert.equal(cycleCorner('top-left', -1), 'bottom-left');
  assert.equal(resizedWidth(400, -30, { fromRightEdge: true }), 430);
  assert.equal(resizedWidth(400, 20, { fromRightEdge: false }), 420);
});

test('panel size and the last corner are remembered', () => {
  const memory = new Map();
  const storage = {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  };
  writePanelMemory(storage, {
    state: 'expanded', corner: 'top-left', width: 510, compactHeight: 280, lastOpen: 'expanded',
  });
  assert.deepEqual(readPanelMemory(storage, defaultPanelMemory(false)), {
    state: 'expanded', corner: 'top-left', width: 510, compactHeight: 280, lastOpen: 'expanded',
  });
  assert.equal(readPanelMemory({ getItem: () => '{' }, defaultPanelMemory(true)).state, 'collapsed');
  const dirty = readPanelMemory({
    getItem: () => JSON.stringify({ state: 'sideways', corner: 'middle', width: 20, compactHeight: 9000 }),
  }, defaultPanelMemory(false));
  assert.equal(dirty.state, 'compact');
  assert.equal(dirty.corner, 'bottom-right');
  assert.equal(dirty.width, 300);
  assert.equal(dirty.compactHeight, 720);
  assert.deepEqual(clampPanelSize(800, 100, { minWidth: 300, maxWidth: 640, minHeight: 220, maxHeight: 480 }), {
    width: 640, height: 220,
  });
});
