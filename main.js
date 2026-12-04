"use strict";

const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  dialog,
  ipcMain,
  nativeImage,
  screen,
  session
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const {
  Store,
  sanitizeState,
  TOKENS,
  MIN_WINDOW,
  MAX_WINDOW
} = require("./store");

const APP_NAME = process.env.EDGEPIN_APP_NAME || "EdgePin";
const APP_ID = process.env.EDGEPIN_APP_ID || "com.edgepin.widget";
const ROOT = __dirname;
const ASSETS = path.join(ROOT, "assets");
const IS_DEV = process.argv.includes("--dev");
const METRICS = TOKENS.metrics || {};
const MOTION = TOKENS.motion || {};
const EDGE_STRIP = Number(METRICS.edgeStrip) || 4;
const EDGE_TRIGGER = Number(METRICS.edgeTrigger) || 8;
const EXPAND_MS = Number(MOTION.expandMs) || 180;
const EDGE_POLL_MS = Number(MOTION.edgePollMs) || 80;
const EDGE_HOVER_DELAY = 520;
const POSITION_SAVE_MS = Number(MOTION.positionSaveMs) || 400;
const DEFAULT_W = 320;
const DEFAULT_H = 420;

app.setName(APP_NAME);
app.setAppUserModelId(APP_ID);

const dataDir = process.env.EDGEPIN_DATA_DIR
  ? path.resolve(process.env.EDGEPIN_DATA_DIR)
  : path.join(app.getPath("appData"), "EdgePin");
const store = new Store({ dir: dataDir });

let currentState = null;
let startupLoad = null;
let win = null;
let tray = null;
let isQuitting = false;
let rendererReady = false;
let pendingCommand = null;
let edgeMode = false;
let edgeCollapsed = false;
let edgeCollapsing = false;
let edgeCollapseTimer = null;
let edgeCooldownUntil = 0;
let edgePollTimer = null;
let edgeHoldCount = 0;
let uiEdgeHold = false;
let edgeOutsideSince = 0;
let edgeHoverSince = 0;
let edgeDragging = false;
let edgeDragStartOffset = 0.5;
let edgeDragStartPoint = null;
let edgeDragMoved = false;
let edgeDisplayId = null;
let normalBounds = null;
let positionTimer = null;
let moveSaveTimer = null;
let isClampingBounds = false;

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampSize(width, height) {
  return {
    width: Math.round(clamp(width, MIN_WINDOW.width, MAX_WINDOW.width)),
    height: Math.round(clamp(height, MIN_WINDOW.height, MAX_WINDOW.height))
  };
}

function clampRectToArea(rect, area) {
  const width = Math.min(Math.max(MIN_WINDOW.width, rect.width), area.width);
  const height = Math.min(Math.max(MIN_WINDOW.height, rect.height), area.height);
  return {
    x: Math.min(Math.max(rect.x, area.x), area.x + area.width - width),
    y: Math.min(Math.max(rect.y, area.y), area.y + area.height - height),
    width,
    height
  };
}

function debugEdge(...args) {
  if (process.env.EDGEPIN_DEBUG_EDGE) {
    console.error("[edge]", ...args);
  }
}

function setEdgeBounds(rect, reason) {
  if (!win || win.isDestroyed() || !rect) return;
  debugEdge(reason, JSON.stringify(rect));
  win.setBounds(rect, false);
}

function defaultWindowRect(width = DEFAULT_W, height = DEFAULT_H) {
  const display = screen.getPrimaryDisplay();
  const area = display.workArea;
  const size = clampSize(width, height);
  return clampRectToArea(
    {
      x: Math.round(area.x + area.width - size.width - 48),
      y: Math.round(area.y + (area.height - size.height) / 2),
      ...size
    },
    area
  );
}

function isRectOnScreen(rect, minVisibleX = 72, minVisibleY = 48) {
  if (!rect) return false;
  return screen.getAllDisplays().some((display) => {
    const area = display.bounds;
    const overlapX = Math.max(
      0,
      Math.min(rect.x + rect.width, area.x + area.width) - Math.max(rect.x, area.x)
    );
    const overlapY = Math.max(
      0,
      Math.min(rect.y + rect.height, area.y + area.height) - Math.max(rect.y, area.y)
    );
    return overlapX >= Math.min(minVisibleX, rect.width) && overlapY >= Math.min(minVisibleY, rect.height);
  });
}

function resolveInitialRect() {
  const saved = currentState.settings.window;
  const size = clampSize(saved.width || DEFAULT_W, saved.height || DEFAULT_H);
  if (Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    const candidate = { x: saved.x, y: saved.y, ...size };
    if (isRectOnScreen(candidate)) {
      return clampRectToArea(candidate, screen.getDisplayMatching(candidate).workArea);
    }
  }
  return defaultWindowRect(size.width, size.height);
}

function getWindowMeta() {
  const bounds = win && !win.isDestroyed() ? win.getBounds() : null;
  const sw = currentState?.settings?.window || {};
  return {
    bounds,
    layer: sw.layer === "desktop" ? "desktop" : "top",
    edgeMode,
    edgeCollapsed,
    edgePosition: currentState?.settings?.edgePosition || "right",
    edgeOffset: clamp(currentState?.settings?.edgeOffset, 0, 1)
  };
}

function send(channel, payload) {
  if (win && !win.isDestroyed() && win.webContents) {
    win.webContents.send(channel, payload);
  }
}

function sendCommand(command) {
  showWindow();
  if (rendererReady) {
    send("app:command", { command });
  } else {
    pendingCommand = command;
  }
}

function reportError(message) {
  send("app:error", { message: String(message || "未知错误") });
}

function enforceSender(event) {
  if (!win || win.isDestroyed() || event.sender !== win.webContents) {
    throw new Error("Unexpected IPC sender");
  }
}

function getDisplayForWindow() {
  if (!win || win.isDestroyed()) return screen.getPrimaryDisplay();
  if (edgeDisplayId != null) {
    const found = screen.getAllDisplays().find((display) => display.id === edgeDisplayId);
    if (found) return found;
  }
  return screen.getDisplayMatching(win.getBounds()) || screen.getPrimaryDisplay();
}

function expandedEdgeRect() {
  if (!win) return null;
  const display = getDisplayForWindow();
  const area = display.workArea;
  // The normal bounds are the source of truth for size: crossing a monitor
  // boundary can make Windows propose a new size for a partly hidden window.
  const current = win.getBounds();
  const width = Math.min(normalBounds?.width || current.width, area.width);
  const height = Math.min(normalBounds?.height || current.height, area.height);
  const position = currentState.settings.edgePosition;
  const offset = clamp(currentState.settings.edgeOffset, 0, 1);
  if (position === "left") {
    return {
      x: area.x,
      y: Math.round(area.y + Math.max(0, area.height - height) * offset),
      width,
      height
    };
  }
  if (position === "top") {
    return {
      x: Math.round(area.x + Math.max(0, area.width - width) * offset),
      y: area.y,
      width,
      height
    };
  }
  return {
    x: area.x + area.width - width,
    y: Math.round(area.y + Math.max(0, area.height - height) * offset),
    width,
    height
  };
}

function collapsedEdgeRect() {
  const expanded = expandedEdgeRect();
  if (!expanded) return null;
  const position = currentState.settings.edgePosition;
  if (position === "left") {
    return { ...expanded, x: expanded.x - expanded.width + EDGE_STRIP };
  }
  if (position === "top") {
    return { ...expanded, y: expanded.y - expanded.height + EDGE_STRIP };
  }
  return { ...expanded, x: expanded.x + expanded.width - EDGE_STRIP };
}

// Keep the persisted "normal" coordinates pointing at the edge location the
// user is currently docked to. This prevents a toggle-off from jumping back to
// a stale pre-sidebar position and keeps restarts at the visible location.
function syncEdgeWindowState() {
  if (!edgeMode || !win || win.isDestroyed() || !currentState) return;
  const rect = expandedEdgeRect();
  if (!rect) return;
  const sw = currentState.settings.window;
  sw.x = rect.x;
  sw.y = rect.y;
  sw.width = rect.width;
  sw.height = rect.height;
}

function setRailBounds() {
  if (!win || win.isDestroyed() || !edgeMode) return null;
  const expanded = expandedEdgeRect();
  const rail = collapsedEdgeRect();
  if (!expanded || !rail) return null;
  // Keep the normal window size while moving the hidden axis off-screen.
  // Sizing first and positioning second avoids Windows suggesting a new size
  // for a borderless window that is already partly outside the work area.
  win.setSize(expanded.width, expanded.height, false);
  win.setPosition(rail.x, rail.y, false);
  const actual = win.getBounds();
  if (
    actual.width !== expanded.width ||
    actual.height !== expanded.height ||
    actual.x !== rail.x ||
    actual.y !== rail.y
  ) {
    // One corrective pass only; never loop on setBounds feedback.
    win.setSize(expanded.width, expanded.height, false);
    win.setPosition(rail.x, rail.y, false);
  }
  return win.getBounds();
}


function edgePayload(phase = "idle") {
  return {
    mode: edgeMode,
    collapsed: edgeCollapsed,
    phase,
    position: currentState.settings.edgePosition,
    offset: clamp(currentState.settings.edgeOffset, 0, 1),
    strip: EDGE_STRIP,
    hold: edgeHoldCount > 0
  };
}

function broadcastEdge(phase) {
  send("edge:state", edgePayload(phase));
}

function clearEdgeTimer() {
  if (edgeCollapseTimer) {
    clearTimeout(edgeCollapseTimer);
    edgeCollapseTimer = null;
  }
}

function holdEdge() {
  edgeHoldCount += 1;
  clearEdgeTimer();
}

function releaseEdge() {
  edgeHoldCount = Math.max(0, edgeHoldCount - 1);
}

function applyLayer() {
  if (!win || win.isDestroyed()) return;
  const top = currentState.settings.window.layer !== "desktop";
  win.setAlwaysOnTop(top, "floating");
}

function syncNormalBoundsToState() {
  if (!win || win.isDestroyed() || edgeMode) return;
  const bounds = win.getBounds();
  const sw = currentState.settings.window;
  sw.x = bounds.x;
  sw.y = bounds.y;
  sw.width = bounds.width;
  sw.height = bounds.height;
}

function clampNormalWindowToScreen() {
  if (!win || win.isDestroyed() || edgeMode || isClampingBounds) return;
  const bounds = win.getBounds();
  const next = clampRectToArea(bounds, screen.getDisplayMatching(bounds).workArea);
  if (
    next.x === bounds.x &&
    next.y === bounds.y &&
    next.width === bounds.width &&
    next.height === bounds.height
  ) {
    return;
  }
  isClampingBounds = true;
  try {
    win.setBounds(next, false);
  } finally {
    isClampingBounds = false;
  }
  syncNormalBoundsToState();
}

let trayTimer = null;
function rebuildTraySoon() {
  if (trayTimer) clearTimeout(trayTimer);
  trayTimer = setTimeout(() => {
    trayTimer = null;
    rebuildTray();
  }, 30);
}

function buildMenuTemplate({ includeExpand = false, includeQuit = true } = {}) {
  const meta = getWindowMeta();
  const visible = Boolean(win && win.isVisible());
  const template = [];
  if (includeExpand) {
    template.push({
      label: edgeCollapsed ? "展开 EdgePin" : "EdgePin 已展开",
      enabled: edgeCollapsed,
      click: () => {
        expandFromEdge();
      }
    });
    template.push({ type: "separator" });
  }
  template.push({
    label: visible ? "隐藏 EdgePin" : "显示 EdgePin",
    click: () => {
      if (win && win.isVisible()) hideWindow();
      else showWindow();
    }
  });
  template.push({
    label: "新建任务",
    click: () => addTaskFromTray()
  });
  template.push({ type: "separator" });
  template.push({
    label: "已置顶",
    type: "checkbox",
    checked: meta.layer === "top",
    click: () => setLayer("top", true)
  });
  template.push({
    label: "取消置顶",
    type: "checkbox",
    checked: meta.layer === "desktop",
    click: () => setLayer("desktop", true)
  });
  const vertical = currentState.settings.edgePosition !== "top";
  template.push({
    label: "细线位置",
    submenu: [
      {
        label: vertical ? "靠上" : "靠左",
        click: () => setEdgeOffsetFromMenu(0.04)
      },
      {
        label: "居中",
        click: () => setEdgeOffsetFromMenu(0.5)
      },
      {
        label: vertical ? "靠下" : "靠右",
        click: () => setEdgeOffsetFromMenu(0.96)
      }
    ]
  });
  template.push({ type: "separator" });
  template.push({
    label: "贴边收起",
    enabled: !edgeMode,
    click: () => {
      showWindow();
      setTimeout(() => enterEdgeMode(), 60);
    }
  });
  template.push({
    label: "取消贴边",
    enabled: edgeMode,
    click: () => exitEdgeMode()
  });
  template.push({ type: "separator" });
  template.push({
    label: "外观设置…",
    click: () => sendCommand("open-appearance")
  });
  template.push({
    label: "归档与统计…",
    click: () => sendCommand("open-archive")
  });
  template.push({
    label: "分组与标签…",
    click: () => sendCommand("open-organizer")
  });
  if (includeQuit) {
    template.push({ type: "separator" });
    template.push({
      label: "退出 EdgePin",
      click: () => quitApp()
    });
  }
  return template;
}

function rebuildTray() {
  if (!tray || tray.isDestroyed()) return;
  try {
    tray.setContextMenu(Menu.buildFromTemplate(buildMenuTemplate()));
    const visible = win && win.isVisible();
    tray.setToolTip(visible ? "EdgePin · 桌面任务" : "EdgePin · 已收进托盘");
  } catch (error) {
    console.error("[tray] update failed", error?.message || error);
  }
}

function showWindow() {
  if (!win || win.isDestroyed()) return;
  if (edgeMode && edgeCollapsed) expandFromEdge();
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  rebuildTraySoon();
}

function hideWindow() {
  if (!win || win.isDestroyed()) return;
  edgeDragging = false;
  edgeDragStartPoint = null;
  edgeHoverSince = 0;
  win.hide();
  rebuildTraySoon();
}

function requireWindow() {
  if (!win || win.isDestroyed()) throw new Error("Window is not ready");
}

function notifyStateChanged(action, extra = {}) {
  syncNormalBoundsToState();
  const saved = store.save(currentState);
  if (!saved.ok) reportError(`保存失败：${saved.error}`);
  send("state:changed", { state: currentState, action, ...extra });
  rebuildTraySoon();
}

function setLayer(layer, fromTray = false) {
  requireWindow();
  const value = layer === "desktop" ? "desktop" : "top";
  currentState.settings.window.layer = value;
  applyLayer();
  store.save(currentState);
  rebuildTraySoon();
  if (fromTray) {
    send("state:changed", { state: currentState, action: "layer" });
  }
  return getWindowMeta();
}

function setEdgeOffsetFromMenu(offset) {
  requireWindow();
  currentState.settings.edgeOffset = clamp(offset, 0, 1);
  if (edgeMode) applyEdgePosition();
  syncEdgeWindowState();
  store.save(currentState);
  send("state:changed", { state: currentState, action: "edge-offset" });
  rebuildTraySoon();
  return getWindowMeta();
}

function startEdgeDrag(point, expanded = false) {
  if (!win || win.isDestroyed() || !edgeMode) return { ok: false };
  clearEdgeTimer();
  edgeCollapsing = false;
  edgeDragging = true;
  edgeDragStartOffset = clamp(currentState.settings.edgeOffset, 0, 1);
  edgeDragStartPoint = { x: Number(point?.x) || 0, y: Number(point?.y) || 0 };
  edgeDragMoved = false;
  edgeHoverSince = 0;
  edgeCooldownUntil = 0;
  if (expanded && !edgeCollapsed) {
    setEdgeBounds(expandedEdgeRect(), "drag-start-expanded");
    broadcastEdge("expanded");
  } else {
    edgeCollapsed = true;
    setRailBounds();
    broadcastEdge("collapsed");
  }
  return { ok: true, offset: edgeDragStartOffset, ...getWindowMeta() };
}

function moveEdgeDrag(point) {
  if (!edgeDragging || !win || win.isDestroyed()) return { ok: false };
  const display = getDisplayForWindow();
  const area = display.workArea;
  const width = normalBounds?.width || win.getBounds().width;
  const height = normalBounds?.height || win.getBounds().height;
  const top = currentState.settings.edgePosition === "top";
  const start = edgeDragStartPoint || { x: 0, y: 0 };
  const available = top ? Math.max(0, area.width - width) : Math.max(0, area.height - height);
  if (available <= 0) return { ok: true, offset: currentState.settings.edgeOffset };
  const delta = top ? Number(point?.x) - start.x : Number(point?.y) - start.y;
  if (Math.abs(delta) > 2) edgeDragMoved = true;
  const offset = clamp(edgeDragStartOffset + delta / available, 0, 1);
  currentState.settings.edgeOffset = offset;
  if (edgeCollapsed) setRailBounds();
  else setEdgeBounds(expandedEdgeRect(), "drag-move");
  return { ok: true, offset, moved: edgeDragMoved };
}

function endEdgeDrag() {
  if (!edgeDragging) return { ok: true, moved: false, offset: currentState.settings.edgeOffset };
  edgeDragging = false;
  edgeDragStartPoint = null;
  edgeHoverSince = 0;
  edgeCooldownUntil = Date.now() + 700;
  if (edgeDragMoved) {
    syncEdgeWindowState();
    store.save(currentState);
    send("state:changed", { state: currentState, action: "edge-offset" });
    rebuildTraySoon();
  }
  const result = {
    ok: true,
    moved: edgeDragMoved,
    offset: currentState.settings.edgeOffset
  };
  edgeDragMoved = false;
  return result;
}

function addTaskFromTray() {
  requireWindow();
  showWindow();
  const minOrder = currentState.tasks.reduce(
    (min, task) => Math.min(min, Number.isFinite(task.order) ? task.order : 0),
    0
  );
  const now = new Date().toISOString();
  const task = {
    id: crypto.randomUUID(),
    title: "新任务",
    done: false,
    doneAt: null,
    note: "",
    due: null,
    priority: 0,
    groupId: null,
    tagIds: [],
    repeat: { freq: "none", interval: 1, weekdays: [], monthDay: null, until: null },
    order: minOrder - 1,
    createdAt: now
  };
  currentState.tasks.unshift(task);
  notifyStateChanged("edit-task", { taskId: task.id });
}

function enterEdgeMode() {
  if (!win || win.isDestroyed() || !win.isVisible()) return getWindowMeta();
  if (!edgeMode) {
    const live = win.getBounds();
    const display = screen.getDisplayMatching(live);
    const area = display.workArea;
    // The live bounds are authoritative when crossing monitors with different
    // DPI scales. Saved DIP dimensions from another display can be larger than
    // the window that is actually on this display.
    const width = Math.min(live.width, area.width);
    const height = Math.min(live.height, area.height);
    const position = currentState.settings.edgePosition;
    const available = position === "top" ? area.width - width : area.height - height;
    // Keep the along-edge coordinate. Docking should only move the window
    // perpendicular to the selected edge, not teleport it to the old center.
    const along = position === "top" ? live.x - area.x : live.y - area.y;
    currentState.settings.edgeOffset =
      available > 0 ? clamp(along / available, 0, 1) : 0.5;
    normalBounds = { x: live.x, y: live.y, width, height };
    edgeDisplayId = display.id;
    edgeMode = true;
    edgeCollapsed = false;
    edgeCollapsing = false;
    edgeDragging = false;
    edgeDragStartPoint = null;
    edgeHoverSince = 0;
    edgeCooldownUntil = 0;
    try {
      // Native resize borders would cover the 4px rail and capture its drag.
      // Custom resize (the corner grip) is used in edge mode instead.
      win.setResizable(false);
    } catch {
      // Best-effort: the window still works if the platform refuses.
    }
    debugEdge("enter", "normal", JSON.stringify(normalBounds), "expanded", JSON.stringify(expandedEdgeRect()));
    setEdgeBounds(expandedEdgeRect(), "enter-expanded");
    syncEdgeWindowState();
    const savedState = store.save(currentState);
    if (!savedState.ok) reportError(`保存贴边位置失败：${savedState.error}`);
    broadcastEdge("enter");
    rebuildTraySoon();
    edgeCollapseTimer = setTimeout(() => {
      edgeCollapseTimer = null;
      beginCollapse();
    }, 35);
  }
  return getWindowMeta();
}

function beginCollapse() {
  if (!win || win.isDestroyed() || !edgeMode || edgeCollapsing) return getWindowMeta();
  if (edgeHoldCount > 0 || uiEdgeHold) return getWindowMeta();
  edgeCollapsing = true;
  edgeOutsideSince = 0;
  clearEdgeTimer();
  debugEdge("beginCollapse");
  broadcastEdge("collapsing");
  edgeCollapseTimer = setTimeout(() => {
    edgeCollapseTimer = null;
    if (!edgeMode || !win || win.isDestroyed()) return;
    edgeCollapsed = true;
    edgeCollapsing = false;
    edgeCooldownUntil = Date.now() + 650;
    const actual = setRailBounds();
    debugEdge("collapsed", "actual", JSON.stringify(actual));
    broadcastEdge("collapsed");
    rebuildTraySoon();
    setTimeout(() => {
      if (!edgeMode || !edgeCollapsed || !win || win.isDestroyed()) return;
      const settled = setRailBounds();
      debugEdge("settle-collapsed", "actual", JSON.stringify(settled));
    }, 110);
  }, EXPAND_MS + 20);
  return getWindowMeta();
}

function expandFromEdge() {
  if (!win || win.isDestroyed()) return getWindowMeta();
  if (!edgeMode) return getWindowMeta();
  clearEdgeTimer();
  edgeCollapsing = false;
  if (edgeCollapsed) {
    const rect = expandedEdgeRect();
    if (rect) win.setBounds(rect, false);
    edgeCollapsed = false;
    edgeOutsideSince = 0;
    edgeHoverSince = 0;
    edgeCooldownUntil = 0;
    debugEdge("expand", JSON.stringify(rect), "actual", JSON.stringify(win.getBounds()));
    broadcastEdge("expanded");
    rebuildTraySoon();
    setTimeout(() => {
      if (!edgeMode || edgeCollapsed || !win || win.isDestroyed()) return;
      const settled = expandedEdgeRect();
      if (settled) win.setBounds(settled, false);
      debugEdge("settle-expanded", JSON.stringify(settled), "actual", JSON.stringify(win.getBounds()));
    }, 110);
  }
  return getWindowMeta();
}

function exitEdgeMode() {
  if (!win || win.isDestroyed()) return getWindowMeta();
  clearEdgeTimer();
  edgeCollapsing = false;
  const wasMode = edgeMode;
  const edgeTarget = wasMode ? expandedEdgeRect() : null;
  edgeMode = false;
  edgeCollapsed = false;
  edgeOutsideSince = 0;
  edgeHoverSince = 0;
  edgeDragging = false;
  edgeDragStartPoint = null;
  edgeCooldownUntil = 0;
  if (wasMode) {
    try {
      win.setResizable(true);
    } catch {
      // Best-effort.
    }
    // Leave the window where the expanded sidebar was. Turning the sidebar off
    // must not snap it back to the location from before it was docked.
    let target = edgeTarget;
    if (!target || !isRectOnScreen(target, 64, 40)) {
      target = normalBounds;
    }
    if (!target || !isRectOnScreen(target, 64, 40)) {
      target = resolveInitialRect();
    }
    debugEdge("exit", "normal", JSON.stringify(normalBounds), "target", JSON.stringify(target));
    win.setBounds(target, false);
    normalBounds = { ...target };
    currentState.settings.window.x = target.x;
    currentState.settings.window.y = target.y;
    currentState.settings.window.width = target.width;
    currentState.settings.window.height = target.height;
    const savedState = store.save(currentState);
    if (!savedState.ok) reportError(`保存窗口位置失败：${savedState.error}`);
    broadcastEdge("exit");
    rebuildTraySoon();
    setTimeout(() => {
      if (!win || win.isDestroyed() || edgeMode) return;
      const bounds = win.getBounds();
      if (bounds.width !== target.width || bounds.height !== target.height) {
        debugEdge(
          "settle-exit",
          "target",
          JSON.stringify(target),
          "actual",
          JSON.stringify(bounds)
        );
        win.setBounds(
          { x: bounds.x, y: bounds.y, width: target.width, height: target.height },
          false
        );
      }
    }, 130);
  }
  return getWindowMeta();
}

function applyEdgePosition() {
  if (!edgeMode || !win) return;
  if (edgeCollapsed) {
    setRailBounds();
  } else {
    const rect = expandedEdgeRect();
    if (rect) win.setBounds(rect, false);
  }
  syncEdgeWindowState();
  broadcastEdge("position");
}

function isPointInEdgeTrigger(point) {
  if (!win || win.isDestroyed()) return false;
  const display = getDisplayForWindow();
  const area = display.workArea;
  const rect = expandedEdgeRect();
  if (!rect) return false;
  const position = currentState.settings.edgePosition;
  if (position === "left") {
    return (
      point.x <= area.x + EDGE_TRIGGER &&
      point.x >= area.x - EDGE_STRIP &&
      point.y >= rect.y - 2 &&
      point.y <= rect.y + rect.height + 2
    );
  }
  if (position === "top") {
    return (
      point.y <= area.y + EDGE_TRIGGER &&
      point.y >= area.y - EDGE_STRIP &&
      point.x >= rect.x - 2 &&
      point.x <= rect.x + rect.width + 2
    );
  }
  return (
    point.x >= area.x + area.width - EDGE_TRIGGER &&
    point.x <= area.x + area.width + EDGE_STRIP &&
    point.y >= rect.y - 2 &&
    point.y <= rect.y + rect.height + 2
  );
}

function startEdgePolling() {
  if (edgePollTimer) clearInterval(edgePollTimer);
  edgePollTimer = setInterval(() => {
    if (!edgeMode || !win || win.isDestroyed() || !win.isVisible()) {
      edgeOutsideSince = 0;
      edgeHoverSince = 0;
      return;
    }
    if (edgeDragging) {
      edgeOutsideSince = 0;
      edgeHoverSince = 0;
      return;
    }
    if (edgeHoldCount > 0 || uiEdgeHold) {
      edgeOutsideSince = 0;
      edgeHoverSince = 0;
      return;
    }
    const point = screen.getCursorScreenPoint();
    if (edgeCollapsed) {
      if (edgeCollapsing) return;
      if (Date.now() < edgeCooldownUntil) {
        edgeHoverSince = 0;
        return;
      }
      if (isPointInEdgeTrigger(point)) {
        if (!edgeHoverSince) edgeHoverSince = Date.now();
        if (Date.now() - edgeHoverSince >= EDGE_HOVER_DELAY) {
          edgeHoverSince = 0;
          expandFromEdge();
        }
      } else {
        edgeHoverSince = 0;
      }
      return;
    }
    if (edgeCollapsing) {
      edgeOutsideSince = 0;
      return;
    }
    const bounds = win.getBounds();
    const inside =
      point.x >= bounds.x - 2 &&
      point.x <= bounds.x + bounds.width + 2 &&
      point.y >= bounds.y - 2 &&
      point.y <= bounds.y + bounds.height + 2;
    if (inside) {
      edgeOutsideSince = 0;
      return;
    }
    const now = Date.now();
    if (!edgeOutsideSince) edgeOutsideSince = now;
    const delay = Number(MOTION.collapseDelayMs) || 500;
    if (now - edgeOutsideSince >= delay) {
      edgeOutsideSince = 0;
      beginCollapse();
    }
  }, EDGE_POLL_MS);
  if (edgePollTimer.unref) edgePollTimer.unref();
}

function schedulePositionSave() {
  if (!win || win.isDestroyed() || edgeMode) return;
  if (moveSaveTimer) clearTimeout(moveSaveTimer);
  moveSaveTimer = setTimeout(() => {
    moveSaveTimer = null;
    if (!win || win.isDestroyed() || edgeMode) return;
    syncNormalBoundsToState();
    const result = store.save(currentState);
    if (!result.ok) reportError(`位置保存失败：${result.error}`);
  }, POSITION_SAVE_MS);
}

function applyStateSettings(previousEdgePosition, previousEdgeOffset) {
  applyLayer();
  if (
    edgeMode &&
    (previousEdgePosition !== currentState.settings.edgePosition ||
      previousEdgeOffset !== currentState.settings.edgeOffset)
  ) {
    applyEdgePosition();
  }
  if (tray) rebuildTraySoon();
}

function createWindow() {
  const initial = resolveInitialRect();

  win = new BrowserWindow({
    width: initial.width,
    height: initial.height,
    x: initial.x,
    y: initial.y,
    minWidth: MIN_WINDOW.width,
    minHeight: MIN_WINDOW.height,
    maxWidth: MAX_WINDOW.width,
    maxHeight: MAX_WINDOW.height,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    show: false,
    resizable: true,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    title: APP_NAME,
    icon: path.join(ASSETS, "icon.ico"),
    webPreferences: {
      preload: path.join(ROOT, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      webviewTag: false,
      devTools: IS_DEV
    }
  });

  win.setMenuBarVisibility(false);
  win.setSkipTaskbar(true);
  win.setAlwaysOnTop(currentState.settings.window.layer !== "desktop", "floating");

  win.once("ready-to-show", () => {
    win.show();
    win.focus();
    if (!tray) createTray();
    rebuildTraySoon();
  });

  win.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      hideWindow();
    }
  });

  win.on("closed", () => {
    win = null;
  });

  win.on("show", () => rebuildTraySoon());
  win.on("hide", () => rebuildTraySoon());
  win.on("move", () => {
    if (process.env.EDGEPIN_DEBUG_EDGE) debugEdge("move", JSON.stringify(win.getBounds()));
    schedulePositionSave();
  });
  win.on("resize", schedulePositionSave);
  win.on("moved", clampNormalWindowToScreen);
  win.on("resized", clampNormalWindowToScreen);

  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event, url) => {
    const current = win.webContents.getURL();
    // Reloading the local shell is allowed (zero-build workflow); navigating
    // anywhere else is not.
    if (url !== current && current !== "") event.preventDefault();
  });
  win.webContents.on("will-attach-webview", (event) => {
    event.preventDefault();
  });

  win.webContents.on("did-start-loading", () => {
    rendererReady = false;
  });

  win.loadFile(path.join(ROOT, "renderer", "index.html"));

  win.webContents.on("did-finish-load", () => {
    if (IS_DEV) {
      win.webContents.openDevTools({ mode: "detach" });
    }
  });
}

function createTray() {
  const scaleFactor = screen.getPrimaryDisplay()?.scaleFactor || 1;
  const trayFile = scaleFactor >= 1.5 ? "tray@2x.png" : "tray.png";
  const trayPath = path.join(ASSETS, trayFile);
  let nextTray = null;
  try {
    let image = nativeImage.createFromPath(trayPath);
    if (image.isEmpty()) {
      image = nativeImage.createFromPath(path.join(ASSETS, "tray.png"));
    }
    if (image.isEmpty()) {
      image = nativeImage.createFromPath(path.join(ASSETS, "icon.png"));
    }
    if (process.env.EDGEPIN_DEBUG_TRAY) {
      console.error(
        "[tray] image",
        image.isEmpty(),
        JSON.stringify(image.getSize()),
        trayPath,
        "destroyed-before",
        tray ? tray.isDestroyed() : "none"
      );
    }
    nextTray = new Tray(image);
    nextTray.setToolTip("EdgePin · 桌面任务");
    nextTray.on("click", () => {
      if (!win || win.isDestroyed()) return;
      if (win.isVisible()) hideWindow();
      else showWindow();
    });
    tray = nextTray;
    rebuildTray();
    if (process.env.EDGEPIN_DEBUG_TRAY) {
      console.error("[tray] configured");
    }
  } catch (error) {
    if (nextTray && !nextTray.isDestroyed()) {
      try {
        nextTray.destroy();
      } catch {
        // Ignore teardown failures; there is no tray to recover.
      }
    }
    tray = null;
    console.error("[tray] unavailable", error?.message || error);
  }
}

function quitApp() {
  isQuitting = true;
  clearEdgeTimer();
  if (edgePollTimer) clearInterval(edgePollTimer);
  if (positionTimer) clearTimeout(positionTimer);
  if (moveSaveTimer) clearTimeout(moveSaveTimer);
  try {
    syncNormalBoundsToState();
    store.save(currentState);
  } catch {
    // The quit path should never be blocked by a failed best-effort save.
  }
  app.quit();
}

function showEdgeMenu() {
  if (!win || win.isDestroyed()) return;
  holdEdge();
  const menu = Menu.buildFromTemplate(buildMenuTemplate({ includeExpand: true, includeQuit: false }));
  menu.popup({
    window: win,
    callback: () => {
      releaseEdge();
    }
  });
}

async function exportState() {
  requireWindow();
  syncNormalBoundsToState();
  holdEdge();
  try {
    const stamp = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(win, {
      title: "导出 EdgePin 数据",
      defaultPath: path.join(app.getPath("documents"), `edgepin-${stamp}.json`),
      filters: [{ name: "JSON 数据", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    return { ...store.exportToFile(result.filePath, currentState), file: result.filePath };
  } catch (error) {
    return { ok: false, error: error.message || String(error) };
  } finally {
    releaseEdge();
  }
}

async function importState() {
  requireWindow();
  holdEdge();
  try {
    const result = await dialog.showOpenDialog(win, {
      title: "导入 EdgePin 数据",
      properties: ["openFile"],
      filters: [{ name: "JSON 数据", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };
    const imported = store.importFromFile(result.filePaths[0]);
    const previousEdgePosition = currentState.settings.edgePosition;
    const previousEdgeOffset = currentState.settings.edgeOffset;
    const oldWindow = { ...currentState.settings.window };
    currentState = sanitizeState(imported);
    currentState.settings.window = {
      ...currentState.settings.window,
      x: oldWindow.x,
      y: oldWindow.y,
      width: oldWindow.width,
      height: oldWindow.height,
      layer: oldWindow.layer
    };
    store.save(currentState);
    applyStateSettings(previousEdgePosition, previousEdgeOffset);
    send("state:changed", { state: currentState, action: "imported" });
    rebuildTraySoon();
    return { ok: true, state: currentState };
  } catch (error) {
    return { ok: false, error: error.message || String(error) };
  } finally {
    releaseEdge();
  }
}

function registerIpc() {
  ipcMain.handle("state:load", (event) => {
    enforceSender(event);
    if (!currentState || !startupLoad) {
      return { state: currentState || null, meta: null };
    }
    return {
      state: currentState,
      meta: {
        dataPath: store.file,
        dataDir,
        version: app.getVersion(),
        electron: process.versions.electron,
        recovered: Boolean(startupLoad.recovered),
        recoveredFrom: startupLoad.recoveredFrom || null,
        corruptFile: startupLoad.corruptFile || null,
        loadError: startupLoad.error
          ? String(startupLoad.error.message || startupLoad.error)
          : null,
        window: getWindowMeta(),
        tokens: TOKENS
      }
    };
  });

  ipcMain.handle("state:save", (event, payload) => {
    enforceSender(event);
    if (!currentState || !payload || typeof payload !== "object" || Array.isArray(payload)) {
      return { ok: false, error: "无效的状态数据，本次未保存" };
    }
    if (!Array.isArray(payload.tasks) || !payload.settings || typeof payload.settings !== "object") {
      return { ok: false, error: "状态数据缺少 tasks/settings，本次未保存" };
    }
    if (!win || win.isDestroyed()) {
      return { ok: false, error: "窗口已关闭，本次未保存" };
    }
    const previousEdgePosition = currentState.settings.edgePosition;
    const previousEdgeOffset = currentState.settings.edgeOffset;
    const incoming = sanitizeState(payload);
    // Window geometry and layer are owned by the main process so frequent
    // renderer saves can never roll back a drag, resize or tray toggle.
    incoming.settings.window = { ...currentState.settings.window };
    if (!edgeMode) {
      const bounds = win.getBounds();
      incoming.settings.window.x = bounds.x;
      incoming.settings.window.y = bounds.y;
      incoming.settings.window.width = bounds.width;
      incoming.settings.window.height = bounds.height;
    }
    currentState = incoming;
    const result = store.save(currentState);
    applyStateSettings(previousEdgePosition, previousEdgeOffset);
    if (!result.ok) reportError(`保存失败：${result.error}`);
    return {
      ok: result.ok,
      savedAt: result.savedAt || null,
      error: result.error || null,
      window: getWindowMeta()
    };
  });

  ipcMain.handle("win:layer", (event, layer) => {
    enforceSender(event);
    return setLayer(layer, false);
  });

  ipcMain.handle("win:resize", (event, size) => {
    enforceSender(event);
    requireWindow();
    if (edgeMode && edgeCollapsed) return getWindowMeta();
    let next = clampSize(size?.width, size?.height);
    const bounds = win.getBounds();
    const area = screen.getDisplayMatching(bounds).workArea;
    if (edgeMode) {
      next.width = Math.min(next.width, area.width);
      next.height = Math.min(next.height, area.height);
      currentState.settings.window.width = next.width;
      currentState.settings.window.height = next.height;
      // The edge rect is derived from normalBounds; without updating it the
      // re-anchor would immediately restore the previous size.
      normalBounds = {
        x: normalBounds?.x ?? bounds.x,
        y: normalBounds?.y ?? bounds.y,
        width: next.width,
        height: next.height
      };
      applyEdgePosition();
      syncEdgeWindowState();
    } else {
      const x = clamp(bounds.x, area.x, area.x + area.width - MIN_WINDOW.width);
      const y = clamp(bounds.y, area.y, area.y + area.height - MIN_WINDOW.height);
      next.width = Math.min(next.width, area.width, area.x + area.width - x);
      next.height = Math.min(next.height, area.height, area.y + area.height - y);
      currentState.settings.window.x = x;
      currentState.settings.window.y = y;
      currentState.settings.window.width = next.width;
      currentState.settings.window.height = next.height;
      win.setBounds({ x, y, ...next }, false);
    }
    return { ...getWindowMeta(), bounds: win.getBounds() };
  });

  ipcMain.handle("win:minimize", (event) => {
    enforceSender(event);
    hideWindow();
    return { hidden: true };
  });

  ipcMain.handle("win:edge", (event, action) => {
    enforceSender(event);
    requireWindow();
    if (action === "enter" || action === "toggle") {
      if (edgeMode) expandFromEdge();
      else enterEdgeMode();
    } else if (action === "exit") {
      exitEdgeMode();
    } else if (action === "collapse") {
      beginCollapse();
    } else if (action === "expand" || action === "hover") {
      expandFromEdge();
    }
    return { ...edgePayload("ack"), ...getWindowMeta() };
  });

  ipcMain.handle("win:edge-menu", (event) => {
    enforceSender(event);
    showEdgeMenu();
    return { ok: true };
  });

  ipcMain.handle("win:edge-hold", (event, held) => {
    enforceSender(event);
    uiEdgeHold = Boolean(held);
    if (uiEdgeHold) {
      edgeOutsideSince = 0;
      edgeHoverSince = 0;
    }
    return { ok: true, held: uiEdgeHold };
  });

  ipcMain.handle("win:edge-drag", (event, payload) => {
    enforceSender(event);
    requireWindow();
    const phase = payload?.phase;
    const point = { x: Number(payload?.x) || 0, y: Number(payload?.y) || 0 };
    if (phase === "start") return startEdgeDrag(point, Boolean(payload?.expanded));
    if (phase === "move") return moveEdgeDrag(point);
    if (phase === "end") return endEdgeDrag();
    return { ok: false };
  });

  ipcMain.handle("state:export", (event) => {
    enforceSender(event);
    return exportState();
  });

  ipcMain.handle("state:import", (event) => {
    enforceSender(event);
    return importState();
  });

  ipcMain.handle("app:quit", (event) => {
    enforceSender(event);
    quitApp();
    return { ok: true };
  });

  ipcMain.on("ui:ready", (event) => {
    if (!win || event.sender !== win.webContents) return;
    // A new renderer cannot know about holds left behind by the old one.
    uiEdgeHold = false;
    edgeHoverSince = 0;
    edgeDragging = false;
    edgeDragStartPoint = null;
    rendererReady = true;
    if (pendingCommand) {
      const command = pendingCommand;
      pendingCommand = null;
      send("app:command", { command });
    }
  });
}

function registerScreenEvents() {
  const onChange = () => {
    if (positionTimer) clearTimeout(positionTimer);
    positionTimer = setTimeout(() => {
      positionTimer = null;
      if (!win || win.isDestroyed()) return;
      if (edgeMode) {
        const displayStillThere =
          edgeDisplayId == null || screen.getAllDisplays().some((d) => d.id === edgeDisplayId);
        if (!displayStillThere) {
          edgeDisplayId = screen.getPrimaryDisplay().id;
        }
        // A resolution, DPI or taskbar change moves the work area even when the
        // display itself is still attached. Adopt the currently visible
        // dimension before re-anchoring so the rail length matches the window.
        const bounds = win.getBounds();
        const area = getDisplayForWindow().workArea;
        normalBounds = {
          x: normalBounds?.x ?? bounds.x,
          y: normalBounds?.y ?? bounds.y,
          width: Math.min(bounds.width, area.width),
          height: Math.min(bounds.height, area.height)
        };
        applyEdgePosition();
        syncEdgeWindowState();
        return;
      }
      if (!edgeMode) {
        clampNormalWindowToScreen();
      }
    }, 450);
  };
  screen.on("display-added", onChange);
  screen.on("display-removed", onChange);
  screen.on("display-metrics-changed", onChange);
}

function startupFailure(message, error) {
  const detail = error ? `\n\n${error.message || String(error)}` : "";
  dialog.showErrorBox("EdgePin 启动失败", `${message}${detail}`);
  app.quit();
}

function initialize() {
  const loaded = store.load();
  startupLoad = loaded;

  if (!loaded.ok) {
    const where = loaded.fatal ? "数据目录无法创建或不可写" : "数据文件读取失败";
    startupFailure(
      `${where}：\n${store.file}\n\n为避免覆盖旧数据，EdgePin 不会写入默认状态。请检查目录权限后重试，或手动恢复 data.bak.json。`,
      loaded.error
    );
    return;
  }

  currentState = sanitizeState(loaded.state);
  const initial = resolveInitialRect();
  currentState.settings.window.x = initial.x;
  currentState.settings.window.y = initial.y;
  currentState.settings.window.width = initial.width;
  currentState.settings.window.height = initial.height;

  if (loaded.fresh) {
    const result = store.save(currentState);
    if (!result.ok) {
      startupFailure("首次创建 data.json 失败。", result.error);
      return;
    }
  }

  if (loaded.recovered) {
    dialog.showMessageBoxSync({
      type: "warning",
      title: "EdgePin 数据已从备份恢复",
      message: "data.json 无法解析，已读取 data.bak.json。",
      detail:
        `损坏文件已保留：${loaded.corruptFile || "无法复制"}\n` +
        "本次不会自动覆盖 data.json；在你进行修改前，可以手动检查备份。"
    });
  }

  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
  session.defaultSession.setPermissionCheckHandler(() => false);

  registerIpc();
  registerScreenEvents();
  createWindow();
  startEdgePolling();
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    showWindow();
  });

  app.whenReady().then(() => {
    initialize();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
      else showWindow();
    });
  }).catch((error) => {
    startupFailure("应用初始化时发生异常。", error);
  });

  app.on("before-quit", () => {
    isQuitting = true;
    clearEdgeTimer();
    if (edgePollTimer) clearInterval(edgePollTimer);
    try {
      if (currentState) {
        syncNormalBoundsToState();
        store.save(currentState);
      }
    } catch {
      // Quit is best-effort when the disk disappears.
    }
  });

  app.on("window-all-closed", () => {
    // EdgePin lives in the tray; it only exits from the tray/menu Quit action.
  });

  app.on("will-quit", () => {
    if (tray && !tray.isDestroyed()) tray.destroy();
  });
}
