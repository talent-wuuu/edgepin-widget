"use strict";

(() => {
  const api = window.api;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const ICONS = {
    brand:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.8 3A1.8 1.8 0 0 0 3 4.8v14.4A1.8 1.8 0 0 0 4.8 21h8.4a1.8 1.8 0 0 0 1.8-1.8v-1.7h-2v1.2H5.3V5.3h7.7V7h2V4.8A1.8 1.8 0 0 0 13.2 3H4.8Z"/><rect x="9" y="7.1" width="7.2" height="1.9" rx=".95" fill="currentColor"/><rect x="9" y="11" width="9" height="1.9" rx=".95" fill="currentColor"/><rect x="9" y="14.9" width="5.4" height="1.9" rx=".95" fill="currentColor"/><rect x="18.2" y="5.3" width="2.8" height="12.3" rx="1.4" fill="currentColor"/></svg>',
    plus:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>',
    pin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 3.5h5.6l-.8 5.2 3 3v1.1H7v-1.1l3-3-.8-5.2Z"/><path d="M12 12.8v7.7"/></svg>',
    edge:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M16.2 4.7v14.6M7 9h6M7 12h4.2"/></svg>',
    more:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.6" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="18.4" cy="12" r="1.25" fill="currentColor" stroke="none"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>',
    archive:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5.2 9v9.2a1.8 1.8 0 0 0 1.8 1.8h10a1.8 1.8 0 0 0 1.8-1.8V9M9.5 13h5"/></svg>',
    sliders:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h5M14 7h6M4 17h8M16 17h4"/><circle cx="11.5" cy="7" r="2"/><circle cx="14.5" cy="17" r="2"/></svg>',
    back:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5M8.5 12h11"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.2 4.2L18.6 7.8"/></svg>',
    restore:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5h9.2a5 5 0 1 1 0 10H8.7"/><path d="M8.8 5.8 5 9.5l3.8 3.7"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.8 7h14.4M9.2 7V4.8h5.6V7M6.8 7l.9 12.2h8.6L17.2 7M10 10.8v5.4M14 10.8v5.4"/></svg>',
    up:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 14.5 5.5-5.5 5.5 5.5"/></svg>',
    down:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>',
    chevron:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    folder:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.3V12l3 1.8"/></svg>',
    tag:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5v6l8.5 8.5 7-7L11 4.5H5a1 1 0 0 0-1 1Z"/><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none"/></svg>',
    download:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5M4.5 18.8h15"/></svg>',
    upload:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4.5M7.5 9 12 4.5 16.5 9M4.5 18.8h15"/></svg>',
    power:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.8v8.4M6.4 6.4a8 8 0 1 0 11.2 0"/></svg>',
    edit:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5 4 4M5 19l.8-4.2L15.6 5a1.4 1.4 0 0 1 2 0l1.4 1.4a1.4 1.4 0 0 1 0 2L9.2 18.2 5 19Z"/></svg>',
    folderPlus:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z"/><path d="M12 11.5v5M9.5 14h5"/></svg>',
    eye:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 12S6.4 6.5 12 6.5 21.2 12 21.2 12 17.6 17.5 12 17.5 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.7"/></svg>'
  };

  const FONT_CANDIDATES = [
    "Microsoft YaHei UI",
    "Microsoft YaHei",
    "Segoe UI Variable Text",
    "Segoe UI",
    "DengXian",
    "SimHei",
    "SimSun",
    "KaiTi",
    "FangSong",
    "Microsoft JhengHei UI",
    "Microsoft JhengHei",
    "Arial",
    "Calibri",
    "Candara",
    "Bahnschrift",
    "Consolas",
    "Cascadia Mono",
    "Cascadia Code"
  ];

  const WEEKDAY_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const WEEKDAY_LONG = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const MONTHS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const COLOR_SWATCHES = {
    fg: ["#EEEEE9", "#F3F5F4", "#17191B", "#66BFB0", "#F06259", "#E6A83A"],
    bg: ["#16181A", "#0C1417", "#F0EDE6", "#1C1C1E", "#243034", "#2B2320"],
    tag: ["#66BFB0", "#F06259", "#E6A83A", "#7E9BFF", "#C7A6FF", "#6FE3C1"]
  };
  const WHEEL_ITEM_HEIGHT = 30;

  const els = {
    app: $("#app"),
    shell: $("#shell"),
    topbar: $("#topbar"),
    todayLabel: $("#todayLabel"),
    listScroll: $("#listScroll"),
    listContent: $("#listContent"),
    emptyState: $("#emptyState"),
    remainingLabel: $("#remainingLabel"),
    archiveBtn: $("#archiveBtn"),
    settingsBtn: $("#settingsBtn"),
    tasksView: $("#tasksView"),
    archivePage: $("#archivePage"),
    archiveBody: $("#archiveBody"),
    archiveBack: $("#archiveBack"),
    archiveClear: $("#archiveClear"),
    scrim: $("#scrim"),
    drawer: $("#appearanceDrawer"),
    fontSelect: $("#fontSelect"),
    fontSizeRange: $("#fontSizeRange"),
    fontSizeValue: $("#fontSizeValue"),
    titleModeSeg: $("#titleModeSeg"),
    fgPicker: $("#fgPicker"),
    fgHex: $("#fgHex"),
    bgPicker: $("#bgPicker"),
    bgHex: $("#bgHex"),
    alphaRange: $("#alphaRange"),
    alphaValue: $("#alphaValue"),
    radiusRange: $("#radiusRange"),
    radiusValue: $("#radiusValue"),
    themeSeg: $("#themeSeg"),
    edgeSeg: $("#edgeSeg"),
    sortSeg: $("#sortSeg"),
    resetAppearance: $("#resetAppearance"),
    popupMenu: $("#popupMenu"),
    taskDialog: $("#taskDialog"),
    detailTitle: $("#detailTitle"),
    detailNote: $("#detailNote"),
    detailDue: $("#detailDue"),
    detailDueButton: $("#detailDueButton"),
    detailDueText: $("#detailDueText"),
    clearDue: $("#clearDue"),
    detailGroup: $("#detailGroup"),
    prioritySeg: $("#prioritySeg"),
    tagPicker: $("#tagPicker"),
    tagEdit: $("#tagEdit"),
    dueDialog: $("#dueDialog"),
    dueDate: $("#dueDate"),
    hourWheel: $("#hourWheel"),
    minuteWheel: $("#minuteWheel"),
    dueClear: $("#dueClear"),
    dueCancel: $("#dueCancel"),
    dueConfirm: $("#dueConfirm"),
    tagDialog: $("#tagDialog"),
    tagChoices: $("#tagChoices"),
    tagClear: $("#tagClear"),
    tagCancel: $("#tagCancel"),
    tagConfirm: $("#tagConfirm"),
    fgPalette: $("#fgPalette"),
    bgPalette: $("#bgPalette"),
    tagPalette: $("#tagPalette"),
    repeatFreq: $("#repeatFreq"),
    repeatInterval: $("#repeatInterval"),
    repeatIntervalWrap: $("#repeatIntervalWrap"),
    repeatUnit: $("#repeatUnit"),
    weekdayRow: $("#weekdayRow"),
    monthdayWrap: $("#monthdayWrap"),
    repeatMonthday: $("#repeatMonthday"),
    repeatUntil: $("#repeatUntil"),
    repeatUntilWrap: $("#repeatUntilWrap"),
    repeatHint: $("#repeatHint"),
    detailDelete: $("#detailDelete"),
    detailSave: $("#detailSave"),
    organizerDialog: $("#organizerDialog"),
    groupList: $("#groupList"),
    tagList: $("#tagList"),
    addGroupForm: $("#addGroupForm"),
    newGroupName: $("#newGroupName"),
    addTagForm: $("#addTagForm"),
    newTagName: $("#newTagName"),
    newTagColor: $("#newTagColor"),
    confirmDialog: $("#confirmDialog"),
    confirmKicker: $("#confirmKicker"),
    confirmTitle: $("#confirmTitle"),
    confirmMessage: $("#confirmMessage"),
    confirmOk: $("#confirmOk"),
    confirmCancel: $("#confirmCancel"),
    toast: $("#toast"),
    toastMessage: $("#toastMessage"),
    toastAction: $("#toastAction"),
    edgeStrip: $("#edgeStrip"),
    topbar: $("#topbar"),
    resizeGrip: $("#resizeGrip")
  };

  const app = {
    data: null,
    tokens: null,
    meta: null,
    theme: null,
    edge: { mode: false, collapsed: false, position: "right" },
    editing: null,
    recentDone: new Map(),
    pulseRecords: new Map(),
    pulseTimers: new Map(),
    saveTimer: null,
    leaveTimer: null,
    toastTimer: null,
    confirmResolver: null,
    confirmReturnFocus: null,
    detailId: null,
    detailTagIds: new Set(),
    tagDraft: new Set(),
    dueDraft: null,
    detailPriority: 0,
    detailWeekdays: new Set(),
    organizerFocusId: null,
    resize: null,
    dragTaskId: null,
    dragSourceGroupId: null,
    edgeDrag: null,
    popupOpen: false,
    edgeHoldSent: false,
    fontList: []
  };

  /* ------------------------------------------------------------------------
     Utilities
  ------------------------------------------------------------------------ */

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function clamp(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function startOfWeek(date) {
    const d = startOfDay(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  function localDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function toLocalInput(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(
      date.getHours()
    )}:${pad2(date.getMinutes())}`;
  }

  function updateDueDisplay() {
    if (!els.detailDueText) return;
    const value = els.detailDue.value;
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) {
      els.detailDueText.textContent = "未设置";
      els.detailDueButton?.classList.add("is-empty");
      return;
    }
    els.detailDueText.textContent = `${formatMonthDay(date)} ${formatTime(date)}`;
    els.detailDueButton?.classList.remove("is-empty");
  }

  function buildWheel(wheel, count, selected, onChange) {
    if (!wheel) return;
    wheel.innerHTML = "";
    for (let index = 0; index < count; index += 1) {
      const item = el("button", "wheel-item", pad2(index));
      item.type = "button";
      item.dataset.index = String(index);
      item.setAttribute("role", "option");
      item.addEventListener("click", () => {
        setWheelIndex(wheel, index, false);
        onChange(index);
      });
      wheel.append(item);
    }
    wheel._wheelChange = onChange;
    setWheelIndex(wheel, selected, false);
  }

  function setWheelIndex(wheel, index, smooth) {
    if (!wheel) return;
    const count = wheel.children.length;
    const safe = Math.min(Math.max(0, Number(index) || 0), Math.max(0, count - 1));
    const target = safe * WHEEL_ITEM_HEIGHT;
    if (smooth) wheel.scrollTo({ top: target, behavior: "smooth" });
    else wheel.scrollTop = target;
    updateWheelActive(wheel, safe);
  }

  function updateWheelActive(wheel, index) {
    Array.from(wheel.children).forEach((item, itemIndex) => {
      const active = itemIndex === index;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
  }

  function readWheelIndex(wheel) {
    const count = wheel.children.length;
    return Math.min(Math.max(0, Math.round(wheel.scrollTop / WHEEL_ITEM_HEIGHT)), Math.max(0, count - 1));
  }

  function bindWheel(wheel) {
    if (!wheel || wheel._wheelBound) return;
    wheel._wheelBound = true;
    let timer = 0;
    const settle = () => {
      const index = readWheelIndex(wheel);
      setWheelIndex(wheel, index, false);
      wheel._wheelChange?.(index);
    };
    wheel.addEventListener("scroll", () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 80);
    });
    wheel.addEventListener("scrollend", settle);
  }

  function openDueDialog() {
    if (els.dueDialog.open) return;
    const value = els.detailDue.value;
    let base = value ? new Date(value) : null;
    if (!base || Number.isNaN(base.getTime())) {
      base = new Date();
      base.setSeconds(0, 0);
      base.setMinutes(Math.ceil(base.getMinutes() / 5) * 5);
    }
    app.dueDraft = {
      date: localDateKey(base),
      hour: base.getHours(),
      minute: base.getMinutes()
    };
    els.dueDate.value = app.dueDraft.date;
    buildWheel(els.hourWheel, 24, app.dueDraft.hour, (hour) => {
      app.dueDraft.hour = hour;
    });
    buildWheel(els.minuteWheel, 60, app.dueDraft.minute, (minute) => {
      app.dueDraft.minute = minute;
    });
    bindWheel(els.hourWheel);
    bindWheel(els.minuteWheel);
    els.dueDialog.showModal();
    requestAnimationFrame(() => {
      setWheelIndex(els.hourWheel, app.dueDraft.hour, false);
      setWheelIndex(els.minuteWheel, app.dueDraft.minute, false);
    });
  }

  function confirmDueDialog() {
    const date = els.dueDate.value || app.dueDraft?.date;
    if (!date) {
      showToast("请选择日期");
      return;
    }
    app.dueDraft = {
      date,
      hour: readWheelIndex(els.hourWheel),
      minute: readWheelIndex(els.minuteWheel)
    };
    els.detailDue.value = `${app.dueDraft.date}T${pad2(app.dueDraft.hour)}:${pad2(
      app.dueDraft.minute
    )}`;
    updateDueDisplay();
    renderRepeatControls();
    els.dueDialog.close();
  }

  function clearDueValue() {
    els.detailDue.value = "";
    updateDueDisplay();
    renderRepeatControls();
  }

  function offsetIso(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
    const offset = -date.getTimezoneOffset();
    const sign = offset >= 0 ? "+" : "-";
    const abs = Math.abs(offset);
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(
      date.getHours()
    )}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}${sign}${pad2(
      Math.floor(abs / 60)
    )}:${pad2(abs % 60)}`;
  }

  function parseTime(value) {
    if (!value) return null;
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }

  function hexToRgb(hex) {
    let value = String(hex || "").trim().replace("#", "");
    if (value.length === 3) {
      value = value
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (!/^[0-9a-fA-F]{6}$/.test(value)) return { r: 28, g: 28, b: 30 };
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function rgba(hex, alpha) {
    const c = hexToRgb(hex);
    return `rgba(${c.r}, ${c.g}, ${c.b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }

  function sanitizeHex(value, fallback) {
    let input = String(value || "").trim().toUpperCase();
    if (!input.startsWith("#")) input = "#" + input;
    if (/^#[0-9A-F]{3}$/.test(input)) {
      input =
        "#" +
        input
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("");
    }
    return /^#[0-9A-F]{6}$/.test(input) ? input : fallback;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function iconButton(iconName, label, className = "icon-btn") {
    const button = el("button", className);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = ICONS[iconName] || "";
    return button;
  }

  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach((node) => {
      const name = node.dataset.icon;
      if (ICONS[name]) node.innerHTML = ICONS[name];
    });
  }

  function activeTasks() {
    return app.data.tasks.filter((task) => !task.done);
  }

  function visibleTasks() {
    return app.data.tasks.filter((task) => !task.done || app.recentDone.has(task.id));
  }

  function taskById(id) {
    return app.data.tasks.find((task) => task.id === id) || null;
  }

  function groupById(id) {
    return app.data.groups.find((group) => group.id === id) || null;
  }

  function tagById(id) {
    return app.data.tags.find((tag) => tag.id === id) || null;
  }

  function isOverlayOpen() {
    return Boolean(
      app.popupOpen ||
        els.drawer.classList.contains("is-open") ||
        !els.archivePage.hidden ||
        $("dialog[open]")
    );
  }

  function syncEdgeHold() {
    if (!app.edge.mode) {
      if (app.edgeHoldSent) {
        app.edgeHoldSent = false;
        api.win.holdEdge(false).catch(() => {});
      }
      return;
    }
    const shouldHold = isOverlayOpen() || Boolean(app.editing) || Boolean(app.resize) || Boolean(app.edgeDrag);
    if (shouldHold === app.edgeHoldSent) return;
    app.edgeHoldSent = shouldHold;
    api.win.holdEdge(shouldHold).catch(() => {
      app.edgeHoldSent = !shouldHold;
    });
  }

  function dateLabel(date = new Date()) {
    return `${MONTHS[date.getMonth()]}月${date.getDate()}日 · ${WEEKDAY_CN[date.getDay()]}`;
  }

  function formatTime(date) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function formatMonthDay(date) {
    return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  /* ------------------------------------------------------------------------
     Appearance
  ------------------------------------------------------------------------ */

  function currentTheme() {
    return app.tokens.themes[app.data.settings.theme] || app.tokens.themes.dark;
  }

  function applyAppearance() {
    if (!app.data) return;
    const settings = app.data.settings;
    const theme = currentTheme();
    const root = document.documentElement;
    const style = root.style;
    const fontSize = Number(settings.fontSize) || 14;
    const alpha = clamp(settings.bgAlpha, 0, 1);
    const pageAlpha = 1;
    const raisedAlpha = 1;
    const font = String(settings.fontFamily || app.tokens.defaultFont || "Microsoft YaHei UI").replace(
      /["\\]/g,
      ""
    );

    root.dataset.theme = settings.theme;
    style.setProperty("--font-ui", `"${font}", "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif`);
    style.setProperty("--fs", `${fontSize}px`);
    style.setProperty("--row-h", `${Math.max(32, fontSize + 18)}px`);
    style.setProperty("--radius", `${settings.radius}px`);
    style.setProperty("--topbar-h", `${app.tokens.metrics?.topbarHeight || 44}px`);
    style.setProperty("--footer-h", `${app.tokens.metrics?.footerHeight || 38}px`);
    style.setProperty("--edge-w", `${app.tokens.metrics?.edgeStrip || 4}px`);
    style.setProperty("--grip", `${app.tokens.metrics?.grip || 16}px`);
    style.setProperty("--checkbox", `${app.tokens.metrics?.checkbox || 16}px`);
    style.setProperty("--priority-w", `${app.tokens.metrics?.priorityBarWidth || 3}px`);
    style.setProperty("--surface", rgba(settings.bgColor, alpha));
    style.setProperty("--surface-page", rgba(settings.bgColor, pageAlpha));
    style.setProperty("--surface-raised", rgba(settings.bgColor, raisedAlpha));
    style.setProperty("--fg", settings.fgColor);
    style.setProperty("--fg-strong", settings.fgColor);
    style.setProperty("--fg-muted", rgba(settings.fgColor, 0.64));
    style.setProperty("--fg-faint", rgba(settings.fgColor, 0.38));
    style.setProperty("--accent", theme.accent);
    style.setProperty("--accent-ink", theme.accentInk || "#0B1020");
    style.setProperty("--danger", theme.danger || "#FF453A");
    style.setProperty("--due-overdue", theme.due?.overdue || theme.danger || "#FF453A");
    style.setProperty("--due-today", theme.due?.today || "#FF9F0A");
    style.setProperty("--stroke", theme.stroke || "rgba(255,255,255,.10)");
    style.setProperty("--stroke-strong", theme.strokeStrong || "rgba(255,255,255,.18)");
    style.setProperty("--hover", theme.hover || "rgba(255,255,255,.06)");
    style.setProperty("--active", theme.active || "rgba(255,255,255,.10)");
    style.setProperty("--field", theme.field || "rgba(255,255,255,.055)");
    style.setProperty("--shadow", theme.shadow || "none");
    style.setProperty("--sheen", theme.sheen || "rgba(255,255,255,.045)");
    style.setProperty("--grain-alpha", String(theme.grainAlpha || 0.035));
    // A desktop-blurring layer on a transparent frameless window is not
    // reliable across Windows compositors; the glass preset therefore uses
    // its alpha surface as the deterministic fallback.
    style.setProperty("--glass-blur", "0px");
    style.setProperty("--ease", "cubic-bezier(.2,.8,.2,1)");
    style.setProperty("--dur", `${app.tokens.motion?.expandMs || 180}ms`);
    style.setProperty("--pulse", `${app.tokens.motion?.pulseMs || 900}ms`);

    document.body.classList.toggle("is-edge", app.edge.mode);
    document.body.classList.toggle("is-resizing", Boolean(app.resize));
    document.body.classList.toggle("titles-ellipsis", settings.titleMode === "ellipsis");

    if (els.todayLabel) els.todayLabel.textContent = dateLabel();
    syncAppearanceControls();
    syncTaskTitleFont();
    syncPaletteSelection(els.fgPalette, settings.fgColor);
    syncPaletteSelection(els.bgPalette, settings.bgColor);
  }

  function syncAppearanceControls() {
    if (!app.data) return;
    const settings = app.data.settings;
    $$("#themeSeg button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.themeValue === settings.theme);
    });
    if (els.fontSelect.value !== settings.fontFamily) els.fontSelect.value = settings.fontFamily;
    const size = String(settings.fontSize);
    if (els.fontSizeRange.value !== size) els.fontSizeRange.value = size;
    els.fontSizeValue.textContent = size;
    const alphaPercent = String(Math.round(settings.bgAlpha * 100));
    if (els.alphaRange.value !== alphaPercent) els.alphaRange.value = alphaPercent;
    els.alphaValue.textContent = `${alphaPercent}%`;
    const radius = String(settings.radius);
    if (els.radiusRange.value !== radius) els.radiusRange.value = radius;
    els.radiusValue.textContent = radius;

    if (els.fgPicker.value.toLowerCase() !== settings.fgColor.toLowerCase()) {
      els.fgPicker.value = settings.fgColor;
    }
    if (document.activeElement !== els.fgHex) els.fgHex.value = settings.fgColor;
    if (els.bgPicker.value.toLowerCase() !== settings.bgColor.toLowerCase()) {
      els.bgPicker.value = settings.bgColor;
    }
    if (document.activeElement !== els.bgHex) els.bgHex.value = settings.bgColor;

    $$("#edgeSeg button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.edgeValue === settings.edgePosition);
    });
    $$("#sortSeg button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.sortValue === settings.sortMode);
    });
    $$("#titleModeSeg button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.titleMode === settings.titleMode);
    });
    $$(".sort-btn").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.sort === settings.sortMode);
    });
  }

  function setupFontList() {
    const select = els.fontSelect;
    const names = [];
    const push = (name) => {
      if (name && !names.includes(name)) names.push(name);
    };
    push(app.data.settings.fontFamily);
    FONT_CANDIDATES.forEach(push);
    app.fontList = names;
    select.innerHTML = "";
    names.forEach((name) => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.append(option);
    });
    select.value = app.data.settings.fontFamily;
  }

  function setupPalettes() {
    const fg = app.data.settings.fgColor;
    const bg = app.data.settings.bgColor;
    renderColorPalette(els.fgPalette, COLOR_SWATCHES.fg, fg, (color) => {
      app.data.settings.fgColor = color;
      els.fgPicker.value = color;
      els.fgHex.value = color;
      applyAppearance();
      persist(0);
    });
    renderColorPalette(els.bgPalette, COLOR_SWATCHES.bg, bg, (color) => {
      app.data.settings.bgColor = color;
      els.bgPicker.value = color;
      els.bgHex.value = color;
      applyAppearance();
      persist(0);
    });
    renderColorPalette(els.tagPalette, COLOR_SWATCHES.tag, els.newTagColor.value, (color) => {
      els.newTagColor.value = color;
      syncPaletteSelection(els.tagPalette, color);
    });
  }

  function renderColorPalette(container, colors, selected, onPick) {
    if (!container) return;
    container.innerHTML = "";
    colors.forEach((color) => {
      const button = el("button", "swatch");
      button.type = "button";
      button.dataset.color = color;
      button.style.setProperty("--swatch", color);
      button.title = color;
      button.setAttribute("aria-label", `使用颜色 ${color}`);
      button.classList.toggle("is-active", String(selected || "").toUpperCase() === color);
      button.addEventListener("click", () => onPick(color));
      container.append(button);
    });
  }

  function syncPaletteSelection(container, color) {
    if (!container) return;
    $$(".swatch", container).forEach((button) => {
      button.classList.toggle("is-active", button.dataset.color === String(color).toUpperCase());
    });
  }


  function persist(delay = 130) {
    if (app.saveTimer) clearTimeout(app.saveTimer);
    app.saveTimer = setTimeout(() => {
      app.saveTimer = null;
      flushSave();
    }, delay);
  }

  async function flushSave() {
    if (!app.data) return { ok: true };
    if (app.saveTimer) {
      clearTimeout(app.saveTimer);
      app.saveTimer = null;
    }
    const snapshot = JSON.parse(JSON.stringify(app.data));
    try {
      const result = await api.state.save(snapshot);
      if (!result || !result.ok) {
        showToast(result?.error ? `保存失败：${result.error}` : "数据保存失败");
        return { ok: false };
      }
      if (result.window) {
        app.data.settings.window.layer = result.window.layer;
      }
      return result;
    } catch (error) {
      showToast(`保存失败：${error.message || error}`);
      return { ok: false };
    }
  }

  /* ------------------------------------------------------------------------
     Due dates, repeat and pulsation
  ------------------------------------------------------------------------ */

  function dueInfo(task) {
    if (!task.due) return null;
    const due = new Date(task.due);
    if (Number.isNaN(due.getTime())) return null;
    const now = new Date();
    const overdue = !task.done && due.getTime() < now.getTime();
    const today = startOfDay(now);
    const dueDay = startOfDay(due);
    const diff = Math.round((dueDay.getTime() - today.getTime()) / 86400000);
    let text;
    let tone;
    if (overdue) {
      text = formatMonthDay(due);
      tone = "overdue";
    } else if (diff === 0) {
      text = `今天 ${formatTime(due)}`;
      tone = "today";
    } else if (diff === 1) {
      text = `明天 ${formatTime(due)}`;
      tone = "tomorrow";
    } else if (diff >= 2 && diff <= 6) {
      text = WEEKDAY_CN[due.getDay()];
      tone = "soon";
    } else {
      text = formatMonthDay(due);
      tone = "later";
    }
    return {
      text,
      tone,
      overdue,
      due,
      title: `截止 ${due.getFullYear()}-${pad2(due.getMonth() + 1)}-${pad2(due.getDate())} ${formatTime(
        due
      )}${repeatSummary(task.repeat) ? " · " + repeatSummary(task.repeat) : ""}`
    };
  }

  function repeatSummary(repeat) {
    if (!repeat || repeat.freq === "none") return "";
    const interval = Number(repeat.interval) || 1;
    const every = interval > 1 ? `每 ${interval} ` : "每";
    if (repeat.freq === "daily") return `${every}天`;
    if (repeat.freq === "weekly") {
      const days = repeat.weekdays?.length
        ? repeat.weekdays.map((d) => WEEKDAY_CN[d % 7]).join("、")
        : "周";
      return `${every}${interval > 1 ? "周" : ""} ${days}`.replace(/\s+/g, " ");
    }
    if (repeat.freq === "monthly") {
      return repeat.monthDay ? `${every}月 ${repeat.monthDay} 号` : `${every}月`;
    }
    return "";
  }

  function advanceRepeatOnce(repeat, base) {
    const interval = Math.max(1, Number(repeat.interval) || 1);
    if (repeat.freq === "daily") {
      return addDays(base, interval);
    }
    if (repeat.freq === "weekly") {
      const weekdays = repeat.weekdays?.length ? repeat.weekdays : [base.getDay() || 7];
      const baseWeek = startOfWeek(base);
      for (let offset = 1; offset <= 7 * interval + 7; offset += 1) {
        const candidate = addDays(base, offset);
        const isoDay = candidate.getDay() === 0 ? 7 : candidate.getDay();
        if (!weekdays.includes(isoDay)) continue;
        const weekDiff = Math.round(
          (startOfWeek(candidate).getTime() - baseWeek.getTime()) / (7 * 86400000)
        );
        if (weekDiff % interval === 0) return candidate;
      }
      return addDays(base, interval * 7);
    }
    if (repeat.freq === "monthly") {
      const targetDay = clamp(Number(repeat.monthDay) || base.getDate(), 1, 31);
      const targetMonth = new Date(base.getFullYear(), base.getMonth() + interval, 1);
      const lastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
      targetMonth.setDate(Math.min(targetDay, lastDay));
      targetMonth.setHours(base.getHours(), base.getMinutes(), base.getSeconds(), 0);
      return targetMonth;
    }
    return null;
  }

  function nextRepeatDate(task, baseDate) {
    const repeat = task.repeat;
    if (!repeat || repeat.freq === "none") return null;
    let cursor = baseDate ? new Date(baseDate) : new Date();
    if (Number.isNaN(cursor.getTime())) return null;
    const now = Date.now();
    const untilEnd = repeat.until ? new Date(repeat.until + "T23:59:59") : null;
    const hasUntil = untilEnd && Number.isFinite(untilEnd.getTime());

    // A task can be completed long after it was due. Walk forward over as many
    // cycles as necessary so the generated instance is never already overdue.
    for (let guard = 0; guard < 1000; guard += 1) {
      const next = advanceRepeatOnce(repeat, cursor);
      if (!next) return null;
      if (hasUntil && next.getTime() > untilEnd.getTime()) return null;
      if (next.getTime() > now) return next;
      cursor = next;
    }
    return null;
  }

  function createNextRepeat(task) {
    if (!task.repeat || task.repeat.freq === "none") return null;
    const base = task.due ? new Date(task.due) : new Date();
    if (Number.isNaN(base.getTime())) return null;
    const nextDate = nextRepeatDate(task, base);
    if (!nextDate) return null;
    return {
      id: uid(),
      title: task.title,
      done: false,
      doneAt: null,
      note: task.note || "",
      due: offsetIso(nextDate),
      priority: task.priority,
      groupId: task.groupId,
      tagIds: [...task.tagIds],
      repeat: {
        freq: task.repeat.freq,
        interval: task.repeat.interval,
        weekdays: [...(task.repeat.weekdays || [])],
        monthDay: task.repeat.monthDay ?? null,
        until: task.repeat.until || null
      },
      order: task.order,
      createdAt: nowIso()
    };
  }

  function schedulePulseCheck() {
    if (!app.data) return;
    const now = Date.now();
    const repeatMs = Number(app.tokens.motion?.pulseRepeatMs) || 600000;
    const alive = new Set();
    activeTasks().forEach((task) => {
      const due = parseTime(task.due);
      if (due == null || due > now) {
        app.pulseRecords.delete(task.id);
        return;
      }
      alive.add(task.id);
      const record = app.pulseRecords.get(task.id);
      if (!record) {
        triggerPulse(task.id);
        app.pulseRecords.set(task.id, { next: now + repeatMs });
        return;
      }
      if (now >= record.next) {
        if (triggerPulse(task.id)) {
          record.next = now + repeatMs;
        }
      }
    });
    for (const id of [...app.pulseRecords.keys()]) {
      if (!alive.has(id)) app.pulseRecords.delete(id);
    }
  }

  function triggerPulse(taskId) {
    const row = $(`.task-row[data-id="${cssEscape(taskId)}"]`, els.listContent);
    if (!row) return false;
    row.classList.remove("is-pulsing");
    void row.offsetWidth;
    row.classList.add("is-pulsing");
    const previous = app.pulseTimers.get(taskId);
    if (previous) clearTimeout(previous);
    const duration = (Number(app.tokens.motion?.pulseMs) || 900) * 3 + 120;
    const timer = setTimeout(() => {
      row.classList.remove("is-pulsing");
      app.pulseTimers.delete(taskId);
    }, duration);
    app.pulseTimers.set(taskId, timer);
    return true;
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(value);
    return String(value).replace(/["\\]/g, "\\$&");
  }

  function refreshDueLabels() {
    if (!app.data) return;
    $$(".task-row", els.listContent).forEach((row) => {
      const task = taskById(row.dataset.id);
      if (!task) return;
      const info = dueInfo(task);
      const dueButton = $(".row-due", row);
      row.classList.toggle("overdue", Boolean(info?.overdue));
      if (!dueButton) return;
      if (!info) {
        dueButton.hidden = true;
        return;
      }
      dueButton.hidden = false;
      dueButton.textContent = info.text;
      dueButton.classList.remove("today", "tomorrow", "soon", "later", "overdue");
      dueButton.classList.add(info.tone);
      dueButton.title = info.title;
    });
  }

  /* ------------------------------------------------------------------------
     Rendering
  ------------------------------------------------------------------------ */

  function updateDocumentTitle() {
    const count = activeTasks().length;
    document.title = `EdgePin${count ? " · " + count : ""}`;
  }

  function syncTaskTitleFont() {
    if (!app.data) return;
    const size = `${Math.round(clamp(app.data.settings.fontSize, 12, 24) * 0.8571 * 100) / 100}px`;
    $$(".row-title, .row-title-input", els.listContent).forEach((node) => {
      node.style.fontSize = size;
    });
  }

  function render() {
    if (!app.data) return;
    applyAppearance();
    renderTopbar();
    renderList();
    renderFooter();
    updateDocumentTitle();
    if (!els.archivePage.hidden) renderArchive();
    if (els.drawer.classList.contains("is-open")) syncAppearanceControls();
  }

  function renderTopbar() {
    const layerButton = $('[data-action="layer"]');
    const edgeButton = $('[data-action="edge"]');
    const top = app.data.settings.window.layer === "top";

    layerButton.classList.toggle("is-on", top);
    layerButton.setAttribute("aria-pressed", String(top));
    layerButton.title = top ? "已置顶 · 点击取消置顶" : "已取消置顶 · 点击置顶";
    layerButton.setAttribute("aria-label", layerButton.title);

    edgeButton.classList.toggle("is-on", app.edge.mode);
    edgeButton.setAttribute("aria-pressed", String(app.edge.mode));
    edgeButton.title = app.edge.mode ? "取消贴边" : "贴边收起";
    edgeButton.setAttribute("aria-label", edgeButton.title);

    document.body.classList.toggle("is-edge", app.edge.mode);
    els.todayLabel.textContent = dateLabel();
  }

  function sortedTasks(tasks) {
    const list = [...tasks];
    if (app.data.settings.sortMode === "due") {
      return list.sort((a, b) => {
        const ad = parseTime(a.due);
        const bd = parseTime(b.due);
        if (ad == null && bd == null) return a.order - b.order;
        if (ad == null) return 1;
        if (bd == null) return -1;
        return ad - bd || a.order - b.order;
      });
    }
    return list.sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
  }

  function sortWithCompletedLast(tasks) {
    const open = sortedTasks(tasks.filter((task) => !task.done));
    const done = sortedTasks(tasks.filter((task) => task.done));
    return [...open, ...done];
  }

  function renderList() {
    updateDocumentTitle();
    const tasks = sortWithCompletedLast(visibleTasks());
    els.listContent.innerHTML = "";
    els.emptyState.hidden = tasks.length > 0;
    if (!tasks.length) {
      return;
    }

    const groups = [...app.data.groups].sort((a, b) => a.order - b.order);
    const sections = [];
    if (!groups.length) {
      sections.push({ group: null, tasks });
    } else {
      const ungrouped = tasks.filter((task) => !task.groupId || !groupById(task.groupId));
      if (ungrouped.length) {
        sections.push({ group: null, tasks: ungrouped });
      }
      groups.forEach((group) => {
        sections.push({
          group,
          tasks: tasks.filter((task) => task.groupId === group.id)
        });
      });
      const listed = new Set(sections.flatMap((section) => section.tasks.map((task) => task.id)));
      const leftovers = tasks.filter((task) => !listed.has(task.id));
      if (leftovers.length) sections.push({ group: null, tasks: leftovers });
    }

    sections.forEach(({ group, tasks: sectionTasks }) => {
      const section = el("section", "group-section");
      if (group) section.dataset.groupId = group.id;
      if (group && group.collapsed) section.classList.add("is-collapsed");

      if (groups.length) {
        const head = el("div", "group-head");
        const toggle = el("button", "group-toggle");
        toggle.type = "button";
        toggle.innerHTML = ICONS.chevron;
        toggle.title = group ? (group.collapsed ? "展开分组" : "折叠分组") : "折叠未分组";
        toggle.setAttribute("aria-label", toggle.title);
        toggle.addEventListener("click", () => {
          if (group) {
            group.collapsed = !group.collapsed;
          } else {
            app.ungroupedCollapsed = !app.ungroupedCollapsed;
            section.classList.toggle("is-collapsed", app.ungroupedCollapsed);
            return;
          }
          persist();
          renderList();
        });
        if (!group && app.ungroupedCollapsed) section.classList.add("is-collapsed");
        head.append(toggle);
        head.append(el("span", "group-name", group ? group.name : "未分组"));
        head.append(
          el("span", "group-count", String(sectionTasks.filter((task) => !task.done).length))
        );

        const actions = el("div", "group-actions");
        const add = iconButton("plus", group ? `在「${group.name}」中新建任务` : "在未分组中新建任务");
        add.addEventListener("click", (event) => {
          event.stopPropagation();
          addTask(group ? group.id : null);
        });
        actions.append(add);
        if (group) {
          const more = iconButton("more", `管理分组「${group.name}」`);
          more.addEventListener("click", (event) => {
            event.stopPropagation();
            openGroupMenu(group, more);
          });
          actions.append(more);
        }
        head.append(actions);
        section.append(head);
      }

      const body = el("div", "group-body");
      if (!sectionTasks.length) {
        body.append(el("div", "group-empty", "暂无任务"));
      } else {
        sectionTasks.forEach((task) => body.append(createTaskRow(task)));
      }
      section.append(body);
      els.listContent.append(section);
    });

    if (app.editing) {
      const forceFocus = Boolean(app.editing.focusNow);
      requestAnimationFrame(() => focusEditingInput(forceFocus));
    }
    syncTaskTitleFont();
  }

  function createTaskRow(task) {
    const info = dueInfo(task);
    const row = el("div", "task-row");
    row.dataset.id = task.id;
    row.draggable = app.data.settings.sortMode === "manual" && !task.done;
    if (info?.overdue) row.classList.add("overdue");
    if (task.done) row.classList.add("done");
    if (app.editing && app.editing.id === task.id) row.classList.add("is-editing");

    const bar = el("span", `priority-bar p${task.priority || 0}`);
    bar.title = ["无优先级", "低优先级", "中优先级", "高优先级"][task.priority || 0];
    row.append(bar);

    const check = el("button", "check-hit");
    check.type = "button";
    check.title = task.done ? "标记为未完成" : "标记为完成";
    check.setAttribute("aria-label", check.title);
    check.innerHTML = `<span class="checkbox">${ICONS.check}</span>`;
    check.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleDone(task.id);
    });
    row.append(check);

    const main = el("div", "row-main");
    if (app.editing && app.editing.id === task.id) {
      const input = el("input", "row-title-input");
      input.type = "text";
      input.maxLength = 500;
      input.autocomplete = "off";
      input.value = app.editing.value;
      input.dataset.editing = "true";
      input.addEventListener("input", () => {
        app.editing.value = input.value;
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          commitInlineEdit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancelInlineEdit();
        }
      });
      input.addEventListener("blur", () => {
        setTimeout(() => {
          if (app.editing && app.editing.id === task.id && document.activeElement !== input) {
            commitInlineEdit();
          }
        }, 0);
      });
      main.append(input);
    } else {
      const title = el("span", "row-title", task.title || "未命名任务");
      title.title = `${task.title || "未命名任务"} · 单击编辑`;
      title.addEventListener("click", (event) => {
        event.stopPropagation();
        startEdit(task.id);
      });
      main.append(title);
      const tags = task.tagIds.map((id) => tagById(id)).filter(Boolean);
      if (tags.length) {
        const tagBox = el("span", "row-tags");
        tags.slice(0, 2).forEach((tag) => {
          const chip = el("span", "tag-chip", tag.name);
          chip.style.setProperty("--tag-color", tag.color);
          chip.title = tag.name;
          tagBox.append(chip);
        });
        if (tags.length > 2) {
          const more = el("span", "tag-chip more", `+${tags.length - 2}`);
          more.title = tags
            .slice(2)
            .map((tag) => tag.name)
            .join("、");
          tagBox.append(more);
        }
        main.append(tagBox);
      }
    }
    row.append(main);

    if (info) {
      const due = el("button", `row-due ${info.tone}`, info.text);
      due.type = "button";
      due.title = `${info.title}\n单击编辑任务详情`;
      due.addEventListener("click", (event) => {
        event.stopPropagation();
        openTaskDialog(task.id);
      });
      row.append(due);
    } else {
      row.append(el("span"));
    }

    const del = el("button", "row-delete");
    del.type = "button";
    del.title = "删除任务";
    del.setAttribute("aria-label", "删除任务");
    del.innerHTML = ICONS.close;
    del.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteTask(task.id);
    });
    row.append(del);

    row.addEventListener("dblclick", (event) => {
      if (event.target.closest("button, input, .row-title")) return;
      openTaskDialog(task.id);
    });

    row.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      openTaskMenu(task, event.clientX, event.clientY);
    });

    row.addEventListener("dragstart", (event) => {
      if (app.data.settings.sortMode !== "manual") {
        event.preventDefault();
        return;
      }
      if (event.target.closest("button, input")) {
        event.preventDefault();
        return;
      }
      app.dragTaskId = task.id;
      app.dragSourceGroupId = task.groupId;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", task.id);
      row.classList.add("dragging");
    });

    row.addEventListener("dragover", (event) => {
      if (!app.dragTaskId || app.dragTaskId === task.id) return;
      const dragged = taskById(app.dragTaskId);
      if (!dragged || dragged.groupId !== task.groupId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      const rect = row.getBoundingClientRect();
      const before = event.clientY < rect.top + rect.height / 2;
      clearDropIndicators();
      row.classList.add(before ? "drop-before" : "drop-after");
    });

    row.addEventListener("dragleave", () => {
      row.classList.remove("drop-before", "drop-after");
    });

    row.addEventListener("drop", (event) => {
      if (!app.dragTaskId || app.dragTaskId === task.id) return;
      const dragged = taskById(app.dragTaskId);
      if (!dragged || dragged.groupId !== task.groupId) return;
      event.preventDefault();
      const rect = row.getBoundingClientRect();
      const before = event.clientY < rect.top + rect.height / 2;
      const draggedId = app.dragTaskId;
      clearDragState();
      moveTask(draggedId, task.id, before);
    });

    row.addEventListener("dragend", clearDragState);
    return row;
  }

  function focusEditingInput(force = false) {
    if (!app.editing) return;
    const input = $(".row-title-input", els.listContent);
    if (!input) return;
    const active = document.activeElement;
    if (!force && active === input) return;
    if (
      !force &&
      active &&
      active !== document.body &&
      active.matches("button, input, select, textarea, [contenteditable]")
    ) {
      return;
    }
    input.focus({ preventScroll: false });
    app.editing.focusNow = false;
    if (app.editing.selectAll) {
      input.select();
      app.editing.selectAll = false;
    } else {
      const length = input.value.length;
      input.setSelectionRange(length, length);
    }
    input.scrollIntoView({ block: "nearest" });
  }

  function renderFooter() {
    const remaining = activeTasks().length;
    els.remainingLabel.textContent = remaining ? `${remaining} 项待办` : "没有待办";
    $$(".sort-btn").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.sort === app.data.settings.sortMode);
    });
    els.archiveBtn.title = "归档与统计";
  }

  function clearDropIndicators() {
    $$(".task-row.drop-before, .task-row.drop-after", els.listContent).forEach((row) => {
      row.classList.remove("drop-before", "drop-after");
    });
  }

  function clearDragState() {
    clearDropIndicators();
    $$(".task-row.dragging", els.listContent).forEach((row) => row.classList.remove("dragging"));
    app.dragTaskId = null;
    app.dragSourceGroupId = null;
  }

  function moveTask(draggedId, targetId, before) {
    if (app.data.settings.sortMode !== "manual") return;
    const all = sortedTasks(activeTasks());
    const draggedIndex = all.findIndex((task) => task.id === draggedId);
    if (draggedIndex < 0) return;
    const dragged = all.splice(draggedIndex, 1)[0];
    let targetIndex = all.findIndex((task) => task.id === targetId);
    if (targetIndex < 0) {
      all.push(dragged);
    } else {
      if (!before) targetIndex += 1;
      all.splice(targetIndex, 0, dragged);
    }
    all.forEach((task, index) => {
      task.order = index;
    });
    persist();
    renderList();
    renderFooter();
  }

  /* ------------------------------------------------------------------------
     Inline editing & task mutations
  ------------------------------------------------------------------------ */

  function startEdit(taskId, options = {}) {
    const task = taskById(taskId);
    if (!task) return;
    if (app.editing && app.editing.id === taskId) {
      focusEditingInput();
      return;
    }
    if (app.editing) commitInlineEdit({ render: false, silent: true });
    closeArchive();
    app.editing = {
      id: task.id,
      value: task.title,
      original: task.title,
      isNew: Boolean(options.isNew),
      selectAll: options.selectAll !== false,
      focusNow: true
    };
    renderList();
    renderFooter();
  }

  function cancelInlineEdit() {
    if (!app.editing) return;
    const editing = app.editing;
    const task = taskById(editing.id);
    if (task && editing.isNew && !editing.original) {
      app.data.tasks = app.data.tasks.filter((item) => item.id !== task.id);
    }
    app.editing = null;
    renderList();
    renderFooter();
    persist(60);
  }

  function commitInlineEdit(options = {}) {
    if (!app.editing) return;
    const { render = true } = options;
    const editing = app.editing;
    const task = taskById(editing.id);
    const value = String(editing.value || "").trim();
    app.editing = null;

    if (!task) {
      if (render) {
        renderList();
        renderFooter();
      }
      return;
    }

    if (!value) {
      const removed = task;
      const index = app.data.tasks.findIndex((item) => item.id === removed.id);
      app.data.tasks = app.data.tasks.filter((item) => item.id !== removed.id);
      persist();
      if (render) {
        renderList();
        renderFooter();
      }
      if (!editing.isNew) {
        showToast("已删除空任务", "撤销", () => {
          app.data.tasks.splice(Math.max(0, index), 0, removed);
          persist();
          render();
        });
      }
      return;
    }

    if (value !== editing.original) {
      task.title = value;
      persist();
    }
    if (render) {
      renderList();
      renderFooter();
    }
  }

  function addTask(groupId = null) {
    if (!app.data) return;
    commitInlineEdit({ render: false, silent: true });
    closeArchive();
    closePopupMenu();
    if (groupId) {
      const group = groupById(groupId);
      if (group) group.collapsed = false;
    } else {
      app.ungroupedCollapsed = false;
    }
    const minOrder = app.data.tasks.reduce(
      (min, task) => Math.min(min, Number.isFinite(task.order) ? task.order : 0),
      0
    );
    const task = {
      id: uid(),
      title: "",
      done: false,
      doneAt: null,
      note: "",
      due: null,
      priority: 0,
      groupId,
      tagIds: [],
      repeat: { freq: "none", interval: 1, weekdays: [], monthDay: null, until: null },
      order: minOrder - 1,
      createdAt: nowIso()
    };
    app.data.tasks.unshift(task);
    app.editing = {
      id: task.id,
      value: "",
      original: "",
      isNew: true,
      selectAll: true,
      focusNow: true
    };
    renderList();
    renderFooter();
    requestAnimationFrame(() => {
      const row = $(`.task-row[data-id="${cssEscape(task.id)}"]`, els.listContent);
      if (row) row.scrollIntoView({ block: "nearest" });
    });
  }

  function keepRecentDone(taskId) {
    const previous = app.recentDone.get(taskId);
    if (previous) clearTimeout(previous);
    const timer = setTimeout(() => {
      app.recentDone.delete(taskId);
      renderList();
      renderFooter();
      renderArchiveIfOpen();
    }, 3200);
    app.recentDone.set(taskId, timer);
  }

  function clearRecentDone(taskId) {
    const timer = app.recentDone.get(taskId);
    if (timer) clearTimeout(timer);
    app.recentDone.delete(taskId);
  }

  function clearAllRecentDone() {
    for (const timer of app.recentDone.values()) clearTimeout(timer);
    app.recentDone.clear();
  }

  function toggleDone(taskId) {
    const task = taskById(taskId);
    if (!task) return;
    commitInlineEdit({ render: false, silent: true });
    const wasDone = task.done;
    if (!wasDone) {
      task.done = true;
      task.doneAt = nowIso();
      let nextTask = null;
      if (task.repeat && task.repeat.freq !== "none") {
        nextTask = createNextRepeat(task);
        if (nextTask) app.data.tasks.push(nextTask);
      }
      app.pulseRecords.delete(task.id);
      keepRecentDone(task.id);
      persist();
      renderList();
      renderFooter();
      showToast(
        nextTask ? "已完成，下一次已排期" : "已完成",
        "撤销",
        () => {
          const liveTask = taskById(task.id);
          clearRecentDone(task.id);
          if (liveTask) {
            liveTask.done = false;
            liveTask.doneAt = null;
          }
          if (nextTask) {
            app.data.tasks = app.data.tasks.filter((item) => item.id !== nextTask.id);
          }
          persist();
          render();
        }
      );
    } else {
      clearRecentDone(task.id);
      task.done = false;
      task.doneAt = null;
      persist();
      renderList();
      renderFooter();
    }
  }

  function deleteTask(taskId, options = {}) {
    const task = taskById(taskId);
    if (!task) return;
    if (app.editing?.id === taskId) app.editing = null;
    clearRecentDone(taskId);
    const index = app.data.tasks.findIndex((item) => item.id === taskId);
    app.data.tasks = app.data.tasks.filter((item) => item.id !== taskId);
    persist();
    render();
    if (!options.silent) {
      showToast("已删除任务", "撤销", () => {
        app.data.tasks.splice(Math.max(0, index), 0, task);
        if (task.done) keepRecentDone(task.id);
        persist();
        render();
      });
    }
  }

  function setPriority(task, priority) {
    task.priority = clamp(priority, 0, 3);
    persist();
    renderList();
  }

  /* ------------------------------------------------------------------------
     Popup menus
  ------------------------------------------------------------------------ */

  function openPopupMenu(items, options = {}) {
    closePopupMenu();
    const menu = els.popupMenu;
    menu.innerHTML = "";

    items.forEach((item) => {
      if (item.separator) {
        menu.append(el("div", "menu-sep"));
        return;
      }
      const button = el("button", "menu-item");
      button.type = "button";
      button.setAttribute("role", "menuitem");
      if (item.disabled) button.disabled = true;
      if (item.danger) button.classList.add("danger");
      if (item.icon) {
        const icon = el("span", "menu-icon");
        icon.innerHTML = ICONS[item.icon] || "";
        button.append(icon);
      } else {
        button.append(el("span", "menu-icon"));
      }
      button.append(el("span", "menu-label", item.label));
      if (item.hint) button.append(el("span", "menu-hint", item.hint));
      if (item.checked) {
        const check = el("span", "menu-check");
        check.innerHTML = ICONS.check;
        button.append(check);
      } else {
        button.append(el("span", "menu-check"));
      }
      button.addEventListener("click", () => {
        if (item.disabled) return;
        closePopupMenu();
        item.action?.();
      });
      menu.append(button);
    });

    menu.hidden = false;
    app.popupOpen = true;
    app.lastMenuAnchor = options.anchor || null;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = menu.getBoundingClientRect();
    let left;
    let top;
    if (options.anchor) {
      const anchorRect = options.anchor.getBoundingClientRect();
      left = options.align === "right" ? anchorRect.right - rect.width : anchorRect.left;
      top = anchorRect.bottom + 5;
      if (top + rect.height > vh - 6) top = Math.max(6, anchorRect.top - rect.height - 5);
    } else {
      left = options.x ?? 8;
      top = options.y ?? 8;
      if (options.align === "right") left -= rect.width;
      if (top + rect.height > vh - 6) top = Math.max(6, vh - rect.height - 6);
    }
    left = clamp(left, 6, Math.max(6, vw - rect.width - 6));
    top = clamp(top, 6, Math.max(6, vh - rect.height - 6));
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;

    const first = menu.querySelector("button:not(:disabled)");
    if (first) requestAnimationFrame(() => first.focus({ preventScroll: true }));
  }

  function closePopupMenu() {
    if (!app.popupOpen) return;
    app.popupOpen = false;
    els.popupMenu.hidden = true;
    els.popupMenu.innerHTML = "";
  }

  function openMoreMenu(anchor) {
    const edgeLabel = app.edge.mode ? "取消贴边" : "贴边收起";
    openPopupMenu(
      [
        { label: "新建任务", icon: "plus", hint: "双击空白", action: () => addTask(null) },
        { label: "外观设置", icon: "sliders", action: () => openDrawer() },
        { label: "归档与统计", icon: "archive", action: () => openArchive() },
        { label: "分组与标签", icon: "tag", action: () => openOrganizer() },
        { separator: true },
        { label: "导入数据…", icon: "upload", action: () => importData() },
        { label: "导出数据…", icon: "download", action: () => exportData() },
        { separator: true },
        { label: edgeLabel, icon: "edge", action: () => toggleEdgeMode() },
        {
          label: app.data.settings.window.layer === "top" ? "已置顶 · 点击取消置顶" : "未置顶 · 点击置顶",
          icon: "pin",
          action: () => toggleLayer()
        }
      ],
      { anchor, align: "right" }
    );
  }

  function openTaskMenu(task, x, y) {
    const priorityItems = [
      { label: "高优先级", checked: task.priority === 3, action: () => setPriority(task, 3) },
      { label: "中优先级", checked: task.priority === 2, action: () => setPriority(task, 2) },
      { label: "低优先级", checked: task.priority === 1, action: () => setPriority(task, 1) },
      { label: "无优先级", checked: task.priority === 0, action: () => setPriority(task, 0) }
    ];
    openPopupMenu(
      [
        { label: "任务详情…", icon: "edit", action: () => openTaskDialog(task.id) },
        {
          label: task.done ? "恢复为未完成" : "标记完成",
          icon: "check",
          action: () => toggleDone(task.id)
        },
        { separator: true },
        ...priorityItems,
        { separator: true },
        { label: "删除任务", icon: "trash", danger: true, action: () => deleteTask(task.id) }
      ],
      { x, y }
    );
  }

  function openGroupMenu(group, anchor) {
    openPopupMenu(
      [
        { label: "在此分组新建任务", icon: "plus", action: () => addTask(group.id) },
        { label: "重命名与排序…", icon: "folder", action: () => openOrganizer(group.id) },
        { separator: true },
        {
          label: "删除分组",
          icon: "trash",
          danger: true,
          action: () => deleteGroup(group.id)
        }
      ],
      { anchor, align: "right" }
    );
  }

  /* ------------------------------------------------------------------------
     Drawer
  ------------------------------------------------------------------------ */

  function openDrawer() {
    commitInlineEdit({ render: true, silent: true });
    closePopupMenu();
    closeArchive();
    els.scrim.hidden = false;
    requestAnimationFrame(() => els.scrim.classList.add("is-open"));
    els.drawer.classList.add("is-open");
    els.drawer.setAttribute("aria-hidden", "false");
    syncAppearanceControls();
    requestAnimationFrame(() => {
      const close = $('[data-action="close-appearance"]', els.drawer);
      close?.focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    document.body.classList.remove("font-preview");
    els.drawer.classList.remove("is-open");
    els.drawer.setAttribute("aria-hidden", "true");
    els.scrim.classList.remove("is-open");
    setTimeout(() => {
      if (!els.drawer.classList.contains("is-open")) els.scrim.hidden = true;
    }, 190);
  }

  function setTheme(themeName) {
    const theme = app.tokens.themes[themeName];
    if (!theme) return;
    const settings = app.data.settings;
    settings.theme = themeName;
    settings.fgColor = theme.fg;
    settings.bgColor = theme.surface;
    settings.bgAlpha = theme.surfaceAlpha;
    applyAppearance();
    persist(0);
  }

  function setEdgePosition(position) {
    if (!["left", "right", "top"].includes(position)) return;
    app.data.settings.edgePosition = position;
    app.edge.position = position;
    els.app.dataset.edge = position;
    applyAppearance();
    persist(0);
    if (app.edge.mode) {
      flushSave()
        .then(() => api.win.edge("expand"))
        .then((state) => updateEdgeState(state))
        .catch(() => {});
    }
  }

  function setSortMode(mode) {
    if (!["manual", "due"].includes(mode)) return;
    app.data.settings.sortMode = mode;
    applyAppearance();
    persist(0);
    renderList();
    renderFooter();
  }

  /* ------------------------------------------------------------------------
     Task dialog
  ------------------------------------------------------------------------ */

  function openTaskDialog(taskId) {
    const task = taskById(taskId);
    if (!task) return;
    commitInlineEdit({ render: true, silent: true });
    closePopupMenu();
    app.detailId = task.id;
    app.detailTagIds = new Set(task.tagIds);
    app.detailPriority = task.priority || 0;
    app.detailWeekdays = new Set(task.repeat?.weekdays || []);

    els.detailTitle.value = task.title;
    els.detailNote.value = task.note || "";
    const dueDate = task.due ? new Date(task.due) : null;
    els.detailDue.value =
      dueDate && !Number.isNaN(dueDate.getTime()) ? toLocalInput(dueDate) : "";
    updateDueDisplay();
    els.repeatFreq.value = task.repeat?.freq || "none";
    els.repeatInterval.value = String(task.repeat?.interval || 1);
    els.repeatUntil.value = task.repeat?.until || "";
    els.repeatMonthday.value = String(
      task.repeat?.monthDay || (dueDate ? dueDate.getDate() : new Date().getDate())
    );

    renderPriorityButtons();
    renderGroupSelect(task.groupId);
    renderTagPicker();
    renderRepeatControls();
    renderWeekdayButtons();

    if (els.taskDialog.open) els.taskDialog.close();
    els.taskDialog.showModal();
    requestAnimationFrame(() => {
      els.detailTitle.focus({ preventScroll: true });
      els.detailTitle.select();
    });
  }

  function renderPriorityButtons() {
    $$("#prioritySeg button").forEach((button) => {
      button.classList.toggle("is-active", Number(button.dataset.priority) === app.detailPriority);
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.priority) === app.detailPriority)
      );
    });
  }

  function renderGroupSelect(selectedId) {
    els.detailGroup.innerHTML = "";
    const none = document.createElement("option");
    none.value = "";
    none.textContent = "未分组";
    els.detailGroup.append(none);
    [...app.data.groups]
      .sort((a, b) => a.order - b.order)
      .forEach((group) => {
        const option = document.createElement("option");
        option.value = group.id;
        option.textContent = group.name;
        els.detailGroup.append(option);
      });
    els.detailGroup.value = selectedId && groupById(selectedId) ? selectedId : "";
  }

  function renderTagPicker() {
    els.tagPicker.innerHTML = "";
    const selected = app.data.tags
      .filter((tag) => app.detailTagIds.has(tag.id))
      .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    if (!selected.length) {
      els.tagPicker.append(el("span", "tag-empty", "未选择标签"));
      return;
    }
    selected.forEach((tag) => {
      const chip = el("span", "tag-chip", tag.name);
      chip.style.setProperty("--tag-color", tag.color);
      els.tagPicker.append(chip);
    });
  }

  function renderTagChoices() {
    els.tagChoices.innerHTML = "";
    if (!app.data.tags.length) {
      els.tagChoices.append(el("span", "tag-empty", "还没有标签，可在「分组与标签」里添加"));
      return;
    }
    [...app.data.tags]
      .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
      .forEach((tag) => {
        const button = el("button", "tag-option");
        button.type = "button";
        button.textContent = tag.name;
        button.style.setProperty("--tag-color", tag.color);
        const active = app.tagDraft.has(tag.id);
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
        button.addEventListener("click", () => {
          if (app.tagDraft.has(tag.id)) app.tagDraft.delete(tag.id);
          else app.tagDraft.add(tag.id);
          renderTagChoices();
        });
        els.tagChoices.append(button);
      });
  }

  function openTagDialog() {
    if (els.tagDialog.open) return;
    app.tagDraft = new Set(app.detailTagIds);
    renderTagChoices();
    if (!els.tagDialog.open) els.tagDialog.showModal();
  }

  function confirmTagDialog() {
    app.detailTagIds = new Set(app.tagDraft);
    renderTagPicker();
    els.tagDialog.close();
  }

  function clearTagDialog() {
    app.tagDraft.clear();
    renderTagChoices();
  }

  function renderWeekdayButtons() {
    $$("#weekdayRow button").forEach((button) => {
      const day = Number(button.dataset.weekday);
      button.classList.toggle("is-active", app.detailWeekdays.has(day));
      button.setAttribute("aria-pressed", String(app.detailWeekdays.has(day)));
    });
  }

  function renderRepeatControls() {
    const freq = els.repeatFreq.value;
    const isNone = freq === "none";
    els.repeatIntervalWrap.hidden = isNone;
    els.weekdayRow.hidden = freq !== "weekly";
    els.monthdayWrap.hidden = freq !== "monthly";
    els.repeatUntilWrap.hidden = isNone;
    els.repeatUnit.textContent = freq === "daily" ? "天" : freq === "weekly" ? "周" : "月";
    const dueValue = els.detailDue.value;
    if (freq !== "none" && !dueValue) {
      els.repeatHint.textContent = "重复任务需要截止时间";
    } else if (isNone) {
      els.repeatHint.textContent = "完成后自动生成下一次";
    } else {
      els.repeatHint.textContent = `下一次：${repeatPreview(freq)}`;
    }
  }

  function repeatPreview(freq) {
    const interval = Math.max(1, Number(els.repeatInterval.value) || 1);
    if (freq === "daily") return interval > 1 ? `每 ${interval} 天` : "每天";
    if (freq === "weekly") {
      const days = [...app.detailWeekdays].sort().map((day) => WEEKDAY_CN[day % 7]).join("、");
      return `${interval > 1 ? `每 ${interval} 周` : "每周"} ${days || "（选一天）"}`;
    }
    if (freq === "monthly") {
      return `${interval > 1 ? `每 ${interval} 月` : "每月"} ${els.repeatMonthday.value || "?"} 号`;
    }
    return "";
  }

  function saveTaskDetail() {
    const task = taskById(app.detailId);
    if (!task) {
      closeTaskDialog();
      return;
    }
    const title = els.detailTitle.value.trim();
    if (!title) {
      showToast("标题不能为空");
      els.detailTitle.focus();
      return;
    }
    const dueValue = els.detailDue.value;
    const dueDate = dueValue ? new Date(dueValue) : null;
    const freq = els.repeatFreq.value;
    if (dueValue && Number.isNaN(dueDate.getTime())) {
      showToast("截止时间格式不正确");
      return;
    }
    if (freq !== "none" && !dueDate) {
      showToast("重复任务需要设置截止时间");
      els.detailDueButton.focus();
      return;
    }

    let monthDay = null;
    if (freq === "monthly") {
      monthDay = clamp(
        Number(els.repeatMonthday.value) || (dueDate ? dueDate.getDate() : 1),
        1,
        31
      );
    }
    let weekdays = [...app.detailWeekdays].sort();
    if (freq === "weekly" && !weekdays.length && dueDate) {
      weekdays = [dueDate.getDay() === 0 ? 7 : dueDate.getDay()];
    }

    task.title = title;
    task.note = els.detailNote.value.trim();
    task.due = dueDate ? offsetIso(dueDate) : null;
    task.priority = clamp(app.detailPriority, 0, 3);
    task.groupId = els.detailGroup.value || null;
    task.tagIds = [...app.detailTagIds].filter((id) => tagById(id));
    task.repeat = {
      freq,
      interval: clamp(Number(els.repeatInterval.value) || 1, 1, 99),
      weekdays: freq === "weekly" ? weekdays : [],
      monthDay: freq === "monthly" ? monthDay : null,
      until: freq !== "none" && els.repeatUntil.value ? els.repeatUntil.value : null
    };
    persist();
    closeTaskDialog();
    render();
    showToast("任务已更新");
  }

  function closeTaskDialog() {
    app.detailId = null;
    if (els.dueDialog.open) els.dueDialog.close();
    if (els.tagDialog.open) els.tagDialog.close();
    if (els.taskDialog.open) els.taskDialog.close();
  }

  function deleteFromDetail() {
    const task = taskById(app.detailId);
    if (!task) return;
    closeTaskDialog();
    deleteTask(task.id);
  }

  /* ------------------------------------------------------------------------
     Organizer (groups & tags)
  ------------------------------------------------------------------------ */

  function openOrganizer(focusId = null) {
    commitInlineEdit({ render: true, silent: true });
    closePopupMenu();
    closeDrawer();
    closeArchive();
    app.organizerFocusId = focusId;
    renderOrganizer();
    if (els.organizerDialog.open) els.organizerDialog.close();
    els.organizerDialog.showModal();
    requestAnimationFrame(() => {
      if (focusId) {
        const input = $(`.organizer-row[data-group-id="${cssEscape(focusId)}"] .organizer-name`);
        if (input) {
          input.focus();
          input.select();
          return;
        }
      }
      $("#newGroupName").focus();
    });
  }

  function renderOrganizer() {
    renderGroupOrganizer();
    renderTagOrganizer();
  }

  function renderGroupOrganizer() {
    els.groupList.innerHTML = "";
    const groups = [...app.data.groups].sort((a, b) => a.order - b.order);
    if (!groups.length) {
      els.groupList.append(el("div", "organizer-empty", "还没有分组。任务可以先放在未分组里。"));
      return;
    }
    groups.forEach((group, index) => {
      const row = el("div", "organizer-row");
      row.dataset.groupId = group.id;
      const up = iconButton("up", "上移分组", "icon-btn small");
      up.disabled = index === 0;
      up.addEventListener("click", () => moveGroup(group.id, -1));
      const down = iconButton("down", "下移分组", "icon-btn small");
      down.disabled = index === groups.length - 1;
      down.addEventListener("click", () => moveGroup(group.id, 1));
      const input = el("input", "organizer-name");
      input.type = "text";
      input.maxLength = 80;
      input.value = group.name;
      input.setAttribute("aria-label", "分组名称");
      const commit = () => {
        const value = input.value.trim();
        if (!value) {
          input.value = group.name;
          return;
        }
        if (value !== group.name) {
          group.name = value;
          persist();
          renderList();
          renderArchiveIfOpen();
        }
      };
      input.addEventListener("change", commit);
      input.addEventListener("blur", commit);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          commit();
          input.blur();
        }
      });
      const count = el(
        "span",
        "organizer-count",
        String(app.data.tasks.filter((task) => !task.done && task.groupId === group.id).length)
      );
      const del = iconButton("trash", "删除分组", "icon-btn small");
      del.addEventListener("click", () => deleteGroup(group.id));
      row.append(up, down, input, count, del);
      els.groupList.append(row);
    });
  }

  function renderTagOrganizer() {
    els.tagList.innerHTML = "";
    const tags = [...app.data.tags].sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    if (!tags.length) {
      els.tagList.append(el("div", "organizer-empty", "还没有标签。标签可用来给任务加彩色标记。"));
      return;
    }
    tags.forEach((tag) => {
      const row = el("div", "organizer-row");
      const color = el("input", "color-picker tiny");
      color.type = "color";
      color.value = tag.color;
      color.setAttribute("aria-label", `标签「${tag.name}」颜色`);
      let draftColor = tag.color;
      color.addEventListener("input", () => {
        draftColor = color.value.toUpperCase();
      });
      const input = el("input", "organizer-name");
      input.type = "text";
      input.maxLength = 40;
      input.value = tag.name;
      input.setAttribute("aria-label", "标签名称");
      const commit = () => {
        const value = input.value.trim();
        if (!value) {
          input.value = tag.name;
          color.value = tag.color;
          draftColor = tag.color;
          return;
        }
        if (value !== tag.name || draftColor !== tag.color) {
          tag.name = value;
          tag.color = draftColor;
          persist();
          renderList();
          if (els.taskDialog.open) renderTagPicker();
          showToast("标签已更新");
        }
      };
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          commit();
          input.blur();
        }
      });
      const check = iconButton("check", "保存标签更改", "icon-btn small");
      check.addEventListener("click", commit);
      const del = iconButton("trash", "删除标签", "icon-btn small");
      del.addEventListener("click", () => deleteTag(tag.id));
      row.append(color, input, check, del);
      els.tagList.append(row);
    });
  }

  function moveGroup(groupId, delta) {
    const groups = [...app.data.groups].sort((a, b) => a.order - b.order);
    const index = groups.findIndex((group) => group.id === groupId);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= groups.length) return;
    const [group] = groups.splice(index, 1);
    groups.splice(target, 0, group);
    groups.forEach((item, i) => {
      item.order = i;
    });
    persist();
    renderOrganizer();
    renderList();
  }

  async function deleteGroup(groupId) {
    const group = groupById(groupId);
    if (!group) return;
    const ok = await confirmAction({
      title: "删除分组？",
      message: `「${group.name}」里的任务会回到未分组，不会被删除。`,
      okLabel: "删除",
      danger: true
    });
    if (!ok) return;
    app.data.groups = app.data.groups.filter((item) => item.id !== groupId);
    app.data.tasks.forEach((task) => {
      if (task.groupId === groupId) task.groupId = null;
    });
    app.data.groups.forEach((item, index) => {
      item.order = index;
    });
    persist();
    render();
    if (els.organizerDialog.open) renderOrganizer();
    showToast("分组已删除，任务已移到未分组");
  }

  async function deleteTag(tagId) {
    const tag = tagById(tagId);
    if (!tag) return;
    const ok = await confirmAction({
      title: "删除标签？",
      message: `「${tag.name}」会从所有任务上移除。`,
      okLabel: "删除",
      danger: true
    });
    if (!ok) return;
    app.data.tags = app.data.tags.filter((item) => item.id !== tagId);
    app.data.tasks.forEach((task) => {
      task.tagIds = task.tagIds.filter((id) => id !== tagId);
    });
    persist();
    render();
    if (els.organizerDialog.open) renderOrganizer();
  }

  /* ------------------------------------------------------------------------
     Archive & stats
  ------------------------------------------------------------------------ */

  function openArchive() {
    commitInlineEdit({ render: true, silent: true });
    closePopupMenu();
    closeDrawer();
    els.archivePage.hidden = false;
    renderArchive();
    requestAnimationFrame(() => els.archiveBack.focus({ preventScroll: true }));
  }

  function closeArchive() {
    if (els.archivePage.hidden) return;
    els.archivePage.hidden = true;
  }

  function renderArchiveIfOpen() {
    if (!els.archivePage.hidden) renderArchive();
  }

  function completedTasks() {
    return app.data.tasks
      .filter((task) => task.done)
      .sort((a, b) => (parseTime(b.doneAt) || 0) - (parseTime(a.doneAt) || 0));
  }

  function currentStreak() {
    const days = new Set();
    app.data.tasks.forEach((task) => {
      if (!task.done || !task.doneAt) return;
      const date = new Date(task.doneAt);
      if (!Number.isNaN(date.getTime())) days.add(localDateKey(date));
    });
    let cursor = startOfDay(new Date());
    if (!days.has(localDateKey(cursor))) cursor = addDays(cursor, -1);
    let streak = 0;
    while (days.has(localDateKey(cursor))) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function renderArchive() {
    if (!app.data || els.archivePage.hidden) return;
    const done = completedTasks();
    els.archiveClear.disabled = !done.length;
    els.archiveBody.innerHTML = "";

    const weekStart = startOfWeek(new Date());
    const lastWeekStart = addDays(weekStart, -7);
    const weekDone = done.filter((task) => {
      const time = parseTime(task.doneAt);
      return time != null && time >= weekStart.getTime();
    }).length;
    const streak = currentStreak();

    const stats = el("div", "stats-grid");
    stats.append(statCard(String(weekDone), "本周完成", "项"));
    stats.append(statCard(String(streak), "连续完成", "天"));

    const groupCard = el("div", "stat-card wide");
    groupCard.append(el("div", "stat-label", "各分组未完成"));
    const groupList = el("div", "group-stat-list");
    const groups = [...app.data.groups].sort((a, b) => a.order - b.order);
    const ungrouped = app.data.tasks.filter((task) => !task.done && !task.groupId).length;
    const groupCounts = groups.map((group) => ({
      name: group.name,
      count: app.data.tasks.filter((task) => !task.done && task.groupId === group.id).length
    }));
    if (ungrouped) groupCounts.push({ name: "未分组", count: ungrouped });
    const maxCount = Math.max(1, ...groupCounts.map((item) => item.count));
    if (!groupCounts.length) {
      groupList.append(el("div", "hint", "还没有未完成任务"));
    } else {
      groupCounts.forEach((item) => {
        const row = el("div", "group-stat");
        row.append(el("span", "group-stat-name", item.name));
        const bar = el("span", "group-stat-bar");
        const fill = el("span");
        fill.style.width = `${Math.round((item.count / maxCount) * 100)}%`;
        bar.append(fill);
        row.append(bar);
        row.append(el("span", "group-stat-count", String(item.count)));
        groupList.append(row);
      });
    }
    groupCard.append(groupList);
    stats.append(groupCard);
    els.archiveBody.append(stats);

    const sections = [
      { title: "本周", tasks: [] },
      { title: "上周", tasks: [] },
      { title: "更早", tasks: [] }
    ];
    done.forEach((task) => {
      const time = parseTime(task.doneAt);
      if (time == null) sections[2].tasks.push(task);
      else if (time >= weekStart.getTime()) sections[0].tasks.push(task);
      else if (time >= lastWeekStart.getTime()) sections[1].tasks.push(task);
      else sections[2].tasks.push(task);
    });

    if (!done.length) {
      const empty = el("div", "archive-empty");
      empty.append(el("p", "", "归档还是空的。"));
      empty.append(el("p", "hint", "勾选完成的任务会出现在这里。"));
      els.archiveBody.append(empty);
      return;
    }

    sections.forEach((section) => {
      if (!section.tasks.length) return;
      const wrap = el("section", "archive-section");
      wrap.append(el("h3", "", `${section.title} · ${section.tasks.length}`));
      section.tasks.forEach((task) => {
        const row = el("div", "archive-row");
        row.append(el("span", "archive-title", task.title));
        const when = parseTime(task.doneAt);
        const text = when
          ? `${formatMonthDay(new Date(when))} ${formatTime(new Date(when))}`
          : "已归档";
        row.append(el("span", "archive-date", text));
        const restore = iconButton("restore", "恢复为未完成", "archive-restore");
        restore.addEventListener("click", () => restoreTask(task.id));
        row.append(restore);
        wrap.append(row);
      });
      els.archiveBody.append(wrap);
    });
  }

  function statCard(value, label, unit) {
    const card = el("div", "stat-card");
    const valueEl = el("div", "stat-value", value);
    if (unit) valueEl.append(el("small", "", unit));
    card.append(valueEl);
    card.append(el("div", "stat-label", label));
    return card;
  }

  function restoreTask(taskId) {
    const task = taskById(taskId);
    if (!task) return;
    task.done = false;
    task.doneAt = null;
    task.order = Math.min(0, ...app.data.tasks.map((item) => item.order)) - 1;
    persist();
    render();
    showToast("已恢复到任务列表");
  }

  async function clearArchive() {
    const done = completedTasks();
    if (!done.length) return;
    const ok = await confirmAction({
      title: "清空归档？",
      message: `将永久删除 ${done.length} 条已完成任务，此操作不可撤销。`,
      okLabel: "清空",
      danger: true
    });
    if (!ok) return;
    app.data.tasks = app.data.tasks.filter((task) => !task.done);
    persist();
    render();
  }

  /* ------------------------------------------------------------------------
     Confirm dialog
  ------------------------------------------------------------------------ */

  function confirmAction({ title, message, okLabel = "确定", danger = false }) {
    if (app.confirmResolver) {
      const previous = app.confirmResolver;
      app.confirmResolver = null;
      previous(false);
    }
    if (els.confirmDialog.open) els.confirmDialog.close();
    app.confirmReturnFocus = document.activeElement;
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOk.textContent = okLabel;
    els.confirmOk.classList.toggle("danger-fill", danger);
    els.confirmDialog.showModal();
    return new Promise((resolve) => {
      app.confirmResolver = resolve;
      requestAnimationFrame(() => els.confirmCancel.focus({ preventScroll: true }));
    });
  }

  function finishConfirm(value) {
    const resolver = app.confirmResolver;
    app.confirmResolver = null;
    if (els.confirmDialog.open) els.confirmDialog.close();
    if (resolver) resolver(value);
    if (app.confirmReturnFocus && app.confirmReturnFocus.focus) {
      requestAnimationFrame(() => app.confirmReturnFocus?.focus?.({ preventScroll: true }));
    }
  }

  /* ------------------------------------------------------------------------
     Data operations
  ------------------------------------------------------------------------ */

  async function exportData() {
    closePopupMenu();
    const saved = await flushSave();
    if (!saved?.ok) return;
    const result = await api.state.export();
    if (result?.ok) {
      showToast("数据已导出");
    } else if (!result?.canceled) {
      showToast(result?.error ? `导出失败：${result.error}` : "导出失败");
    }
  }

  async function importData() {
    closePopupMenu();
    const ok = await confirmAction({
      title: "导入数据？",
      message: "导入会用文件内容替换当前任务与外观设置。建议先导出一份备份。",
      okLabel: "选择文件",
      danger: true
    });
    if (!ok) return;
    const result = await api.state.import();
    if (result?.ok && result.state) {
      app.data = result.state;
      app.edge.position = app.data.settings.edgePosition;
      els.app.dataset.edge = app.edge.position;
      closeAllOverlays();
      setupFontList();
      applyAppearance();
      render();
      showToast("数据已导入");
    } else if (!result?.canceled) {
      showToast(result?.error ? `导入失败：${result.error}` : "导入失败");
    }
  }

  async function closeToTray() {
    commitInlineEdit({ render: true, silent: true });
    await flushSave();
    await api.win.minimize();
  }

  /* ------------------------------------------------------------------------
     Window layer & edge
  ------------------------------------------------------------------------ */

  async function toggleLayer() {
    const next = app.data.settings.window.layer === "top" ? "desktop" : "top";
    try {
      const result = await api.win.layer(next);
      app.data.settings.window.layer = result.layer;
      renderTopbar();
      showToast(next === "top" ? "已置顶" : "取消置顶");
    } catch (error) {
      showToast(`操作失败：${error.message || error}`);
    }
  }

  async function toggleEdgeMode() {
    closePopupMenu();
    commitInlineEdit({ render: true, silent: true });
    const action = app.edge.mode ? "exit" : "enter";
    try {
      const result = await api.win.edge(action);
      updateEdgeState(result);
    } catch (error) {
      showToast(`贴边失败：${error.message || error}`);
    }
  }

  function updateEdgeState(payload) {
    if (!payload) return;
    const mode = payload.mode ?? payload.edgeMode ?? app.edge.mode;
    const collapsed = payload.collapsed ?? payload.edgeCollapsed ?? app.edge.collapsed;
    const position =
      payload.position || payload.edgePosition || app.data?.settings.edgePosition || "right";
    const phase = payload.phase || "idle";

    app.edge = {
      mode: Boolean(mode),
      collapsed: Boolean(collapsed),
      collapsing: Boolean(mode) && phase === "collapsing" && !collapsed,
      position
    };
    if (app.data && Number.isFinite(Number(payload.offset))) {
      app.data.settings.edgeOffset = clamp(Number(payload.offset), 0, 1);
    }
    els.app.dataset.edge = position;
    els.app.classList.toggle("edge-mode", app.edge.mode);
    els.app.classList.toggle("edge-collapsing", app.edge.collapsing);
    els.app.classList.toggle("edge-collapsed", app.edge.mode && app.edge.collapsed);
    document.body.classList.toggle("is-edge", app.edge.mode);

    if (app.edge.mode && (app.edge.collapsing || app.edge.collapsed)) {
      commitInlineEdit({ render: true, silent: true });
      closeAllOverlays();
    }

    if (!app.edge.collapsed) {
      if (app.leaveTimer) {
        clearTimeout(app.leaveTimer);
        app.leaveTimer = null;
      }
    }
    renderTopbar();
    syncAppearanceControls();
    syncEdgeHold();
  }

  function scheduleEdgeCollapse() {
    if (!app.edge.mode || app.edge.collapsed || app.edge.collapsing) return;
    if (isOverlayOpen() || app.editing || app.resize) return;
    if (app.leaveTimer) clearTimeout(app.leaveTimer);
    const delay = Number(app.tokens.motion?.collapseDelayMs) || 500;
    app.leaveTimer = setTimeout(async () => {
      app.leaveTimer = null;
      if (
        !app.edge.mode ||
        app.edge.collapsed ||
        app.edge.collapsing ||
        isOverlayOpen() ||
        app.editing ||
        app.resize
      ) {
        return;
      }
      try {
        const result = await api.win.edge("collapse");
        updateEdgeState(result);
      } catch {
        // The main process owns the actual bounds; an IPC miss is harmless here.
      }
    }, delay);
  }

  /* ------------------------------------------------------------------------
     Self-drawn resize
  ------------------------------------------------------------------------ */

  function beginResize(event) {
    if (!app.data) return;
    if (app.edge.mode && app.edge.collapsed) return;
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    const startX = event.screenX;
    const startY = event.screenY;
    const startWidth = window.innerWidth;
    const startHeight = window.innerHeight;
    app.resize = {
      pointerId: event.pointerId,
      startX,
      startY,
      startWidth,
      startHeight,
      width: startWidth,
      height: startHeight,
      // A right-docked window uses its inner (left) bottom corner so there is
      // room to grow; horizontal movement is inverted for that grip.
      invertX: app.edge.mode && app.edge.position === "right",
      raf: 0,
      lastSent: { width: startWidth, height: startHeight }
    };
    document.body.classList.add("is-resizing");
    try {
      els.resizeGrip.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail if the pointer is already gone.
    }
  }

  function moveResize(event) {
    if (!app.resize || event.pointerId !== app.resize.pointerId) return;
    const dx = event.screenX - app.resize.startX;
    const widthDelta = app.resize.invertX ? -dx : dx;
    const width = Math.round(clamp(app.resize.startWidth + widthDelta, 240, 900));
    const height = Math.round(
      clamp(app.resize.startHeight + (event.screenY - app.resize.startY), 180, 1000)
    );
    app.resize.width = width;
    app.resize.height = height;
    if (app.resize.raf) return;
    // A transparent, unfocused widget can have requestAnimationFrame throttled;
    // a short timer keeps the grip responsive in that state too.
    app.resize.raf = setTimeout(async () => {
      if (!app.resize) return;
      app.resize.raf = 0;
      const target = { width: app.resize.width, height: app.resize.height };
      if (
        target.width === app.resize.lastSent.width &&
        target.height === app.resize.lastSent.height
      ) {
        return;
      }
      app.resize.lastSent = target;
      try {
        await api.win.resize(target.width, target.height);
      } catch {
        // Resize is best-effort while the pointer is moving.
      }
    }, 16);
  }

  function endResize(event) {
    if (!app.resize) return;
    if (event.pointerId !== undefined && event.pointerId !== app.resize.pointerId) return;
    if (app.resize.raf) clearTimeout(app.resize.raf);
    const finalWidth = app.resize.width;
    const finalHeight = app.resize.height;
    if (
      finalWidth !== app.resize.lastSent.width ||
      finalHeight !== app.resize.lastSent.height
    ) {
      app.resize.lastSent = { width: finalWidth, height: finalHeight };
      api.win.resize(finalWidth, finalHeight).catch(() => {});
    }
    try {
      els.resizeGrip.releasePointerCapture(app.resize.pointerId);
    } catch {
      // Ignore.
    }
    app.resize = null;
    document.body.classList.remove("is-resizing");
    persist(420);
  }

  /* ------------------------------------------------------------------------
     Toast
  ------------------------------------------------------------------------ */

  function showToast(message, actionLabel = "", action = null, duration = 4000) {
    if (!els.toast) return;
    els.toastMessage.textContent = message;
    if (actionLabel && action) {
      els.toastAction.hidden = false;
      els.toastAction.textContent = actionLabel;
      els.toastAction.onclick = () => {
        hideToast();
        action();
      };
    } else {
      els.toastAction.hidden = true;
      els.toastAction.onclick = null;
    }
    els.toast.hidden = false;
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = setTimeout(() => hideToast(), duration);
  }

  function hideToast() {
    if (app.toastTimer) clearTimeout(app.toastTimer);
    app.toastTimer = null;
    els.toast.hidden = true;
    els.toastAction.hidden = true;
    els.toastAction.onclick = null;
  }

  function closeAllOverlays() {
    closePopupMenu();
    closeDrawer();
    closeTaskDialog();
    if (els.organizerDialog.open) els.organizerDialog.close();
    if (els.confirmDialog.open) {
      finishConfirm(false);
    }
    closeArchive();
  }

  /* ------------------------------------------------------------------------
     Events
  ------------------------------------------------------------------------ */

  function bindStaticEvents() {
    $$("[data-icon]").forEach((node) => {
      const name = node.dataset.icon;
      if (ICONS[name]) node.innerHTML = ICONS[name];
    });

    $('[data-action="new-task"]').addEventListener("click", () => addTask(null));
    $('[data-action="layer"]').addEventListener("click", toggleLayer);
    $('[data-action="edge"]').addEventListener("click", toggleEdgeMode);
    $('[data-action="more"]').addEventListener("click", (event) => {
      openMoreMenu(event.currentTarget);
    });
    $('[data-action="close"]').addEventListener("click", closeToTray);

    els.archiveBtn.addEventListener("click", openArchive);
    els.settingsBtn.addEventListener("click", openDrawer);
    els.archiveBack.addEventListener("click", closeArchive);
    els.archiveClear.addEventListener("click", clearArchive);

    $$(".sort-btn").forEach((button) => {
      button.addEventListener("click", () => setSortMode(button.dataset.sort));
    });

    $('[data-action="close-appearance"]').addEventListener("click", closeDrawer);
    els.scrim.addEventListener("click", closeDrawer);

    $$("#themeSeg button").forEach((button) => {
      button.addEventListener("click", () => setTheme(button.dataset.themeValue));
    });
    els.fontSelect.addEventListener("change", () => {
      app.data.settings.fontFamily = els.fontSelect.value;
      applyAppearance();
      persist(0);
    });
    els.fontSizeRange.addEventListener("input", () => {
      app.data.settings.fontSize = clamp(els.fontSizeRange.value, 12, 24);
      applyAppearance();
      persist();
    });
    els.fontSizeRange.addEventListener("pointerdown", () => {
      document.body.classList.add("font-preview");
    });
    window.addEventListener("pointerup", () => {
      document.body.classList.remove("font-preview");
    });
    window.addEventListener("pointercancel", () => {
      document.body.classList.remove("font-preview");
    });
    $$("#titleModeSeg button").forEach((button) => {
      button.addEventListener("click", () => {
        app.data.settings.titleMode = button.dataset.titleMode === "ellipsis" ? "ellipsis" : "wrap";
        applyAppearance();
        persist(0);
      });
    });
    els.alphaRange.addEventListener("input", () => {
      app.data.settings.bgAlpha = clamp(Number(els.alphaRange.value) / 100, 0, 1);
      applyAppearance();
      persist();
    });
    els.radiusRange.addEventListener("input", () => {
      app.data.settings.radius = clamp(els.radiusRange.value, 0, 28);
      applyAppearance();
      persist();
    });

    els.fgPicker.addEventListener("input", () => {
      app.data.settings.fgColor = els.fgPicker.value.toUpperCase();
      applyAppearance();
      persist();
    });
    els.fgHex.addEventListener("change", () => {
      const color = sanitizeHex(els.fgHex.value, app.data.settings.fgColor);
      app.data.settings.fgColor = color;
      els.fgHex.value = color;
      applyAppearance();
      persist(0);
    });
    els.fgHex.addEventListener("keydown", (event) => {
      if (event.key === "Enter") els.fgHex.blur();
    });
    els.bgPicker.addEventListener("input", () => {
      app.data.settings.bgColor = els.bgPicker.value.toUpperCase();
      applyAppearance();
      persist();
    });
    els.bgHex.addEventListener("change", () => {
      const color = sanitizeHex(els.bgHex.value, app.data.settings.bgColor);
      app.data.settings.bgColor = color;
      els.bgHex.value = color;
      applyAppearance();
      persist(0);
    });
    els.bgHex.addEventListener("keydown", (event) => {
      if (event.key === "Enter") els.bgHex.blur();
    });

    $$("#edgeSeg button").forEach((button) => {
      button.addEventListener("click", () => setEdgePosition(button.dataset.edgeValue));
    });
    $$("#sortSeg button").forEach((button) => {
      button.addEventListener("click", () => setSortMode(button.dataset.sortValue));
    });
    els.resetAppearance.addEventListener("click", resetAppearance);

    els.listScroll.addEventListener("dblclick", (event) => {
      if (event.target.closest(".task-row, .group-head, button, input, textarea")) return;
      addTask(null);
    });

    els.resizeGrip.addEventListener("pointerdown", beginResize);
    window.addEventListener("pointermove", moveResize);
    window.addEventListener("pointerup", endResize);
    window.addEventListener("pointercancel", endResize);

    document.addEventListener("mouseleave", scheduleEdgeCollapse);
    document.documentElement.addEventListener("mouseenter", () => {
      if (app.leaveTimer) {
        clearTimeout(app.leaveTimer);
        app.leaveTimer = null;
      }
    });
    document.addEventListener("mouseenter", () => {
      if (app.leaveTimer) {
        clearTimeout(app.leaveTimer);
        app.leaveTimer = null;
      }
    });

    let edgeDrag = null;

    function beginEdgePointer(event, source) {
      if (event.button !== 0) return;
      if (!app.edge.mode) return;
      if (source === "strip") {
        if (!(app.edge.collapsed || app.edge.collapsing)) return;
      } else {
        if (app.edge.collapsed || app.edge.collapsing) return;
        if (isOverlayOpen()) return;
        if (
          event.target.closest(
            "button, a, input, select, textarea, [role='button'], .top-actions"
          )
        ) {
          return;
        }
      }
      const element = source === "topbar" ? els.topbar : els.edgeStrip;
      if (!element) return;
      event.preventDefault();
      edgeDrag = {
        pointerId: event.pointerId,
        startX: event.screenX,
        startY: event.screenY,
        moved: false,
        source,
        element,
        expandOnClick: source === "strip"
      };
      app.edgeDrag = edgeDrag;
      element.classList.add("is-dragging");
      syncEdgeHold();
      try {
        element.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events cannot be captured; window handlers still work.
      }
      api.win
        .edgeDrag("start", {
          x: event.screenX,
          y: event.screenY,
          expanded: source === "topbar"
        })
        .catch(() => {});
    }

    function finishEdgePointer(event, cancelled = false) {
      if (!edgeDrag || (event.pointerId !== undefined && event.pointerId !== edgeDrag.pointerId)) {
        return;
      }
      const drag = edgeDrag;
      edgeDrag = null;
      app.edgeDrag = null;
      drag.element.classList.remove("is-dragging");
      try {
        drag.element.releasePointerCapture(drag.pointerId);
      } catch {
        // Capture may already have been released.
      }
      syncEdgeHold();
      api.win
        .edgeDrag("end", { x: event.screenX, y: event.screenY })
        .then((result) => {
          if (!result?.moved && !cancelled && drag.expandOnClick) {
            api.win.edge("expand").then(updateEdgeState).catch(() => {});
          }
        })
        .catch(() => {});
    }

    els.edgeStrip.addEventListener("pointerdown", (event) => {
      beginEdgePointer(event, "strip");
    });

    els.topbar.addEventListener("pointerdown", (event) => {
      beginEdgePointer(event, "topbar");
    });

    window.addEventListener("pointermove", (event) => {
      if (!edgeDrag || event.pointerId !== edgeDrag.pointerId) return;
      if (
        Math.abs(event.screenX - edgeDrag.startX) > 2 ||
        Math.abs(event.screenY - edgeDrag.startY) > 2
      ) {
        edgeDrag.moved = true;
      }
      api.win
        .edgeDrag("move", { x: event.screenX, y: event.screenY })
        .catch(() => {});
    });

    window.addEventListener("pointerup", (event) => finishEdgePointer(event, false));
    window.addEventListener("pointercancel", (event) => finishEdgePointer(event, true));

    els.edgeStrip.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        api.win.edge("expand").then(updateEdgeState).catch(() => {});
      }
    });
    els.edgeStrip.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      api.win.edgeMenu();
    });

    document.addEventListener("pointerdown", (event) => {
      if (!app.popupOpen) return;
      if (event.target.closest("#popupMenu")) return;
      closePopupMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (app.popupOpen) {
        event.preventDefault();
        closePopupMenu();
        return;
      }
      if (app.editing) {
        event.preventDefault();
        cancelInlineEdit();
        return;
      }
      if (els.drawer.classList.contains("is-open")) {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (!els.archivePage.hidden) {
        event.preventDefault();
        closeArchive();
      }
    });
    window.addEventListener("blur", () => {
      document.body.classList.remove("font-preview");
      if (app.editing) {
        commitInlineEdit({ render: true, silent: true });
      }
    });

    bindTaskDialogEvents();
    bindOrganizerEvents();
    bindConfirmEvents();
  }

  function bindTaskDialogEvents() {
    $$("[data-close-dialog]", els.taskDialog).forEach((button) => {
      button.addEventListener("click", closeTaskDialog);
    });
    els.taskDialog.addEventListener("close", () => {
      app.detailId = null;
    });
    els.taskDialog.addEventListener("click", (event) => {
      if (event.target === els.taskDialog) closeTaskDialog();
    });
    $$("#prioritySeg button").forEach((button) => {
      button.addEventListener("click", () => {
        app.detailPriority = Number(button.dataset.priority);
        renderPriorityButtons();
      });
    });
    els.clearDue.addEventListener("click", () => {
      clearDueValue();
    });
    els.detailDueButton.addEventListener("click", openDueDialog);
    els.dueDate.addEventListener("change", () => {
      if (app.dueDraft) app.dueDraft.date = els.dueDate.value;
    });
    els.dueConfirm.addEventListener("click", confirmDueDialog);
    els.dueCancel.addEventListener("click", () => els.dueDialog.close());
    els.dueClear.addEventListener("click", () => {
      clearDueValue();
      els.dueDialog.close();
    });
    $$("[data-close-due]", els.dueDialog).forEach((button) => {
      button.addEventListener("click", () => els.dueDialog.close());
    });
    els.dueDialog.addEventListener("click", (event) => {
      if (event.target === els.dueDialog) els.dueDialog.close();
    });
    els.tagEdit.addEventListener("click", openTagDialog);
    els.tagConfirm.addEventListener("click", confirmTagDialog);
    els.tagCancel.addEventListener("click", () => els.tagDialog.close());
    els.tagClear.addEventListener("click", clearTagDialog);
    $$("[data-close-tags]", els.tagDialog).forEach((button) => {
      button.addEventListener("click", () => els.tagDialog.close());
    });
    els.tagDialog.addEventListener("click", (event) => {
      if (event.target === els.tagDialog) els.tagDialog.close();
    });
    els.repeatFreq.addEventListener("change", () => {
      if (els.repeatFreq.value === "weekly" && !app.detailWeekdays.size) {
        const due = els.detailDue.value ? new Date(els.detailDue.value) : null;
        const day = due && !Number.isNaN(due.getTime()) ? (due.getDay() === 0 ? 7 : due.getDay()) : 1;
        app.detailWeekdays.add(day);
      }
      renderRepeatControls();
      renderWeekdayButtons();
    });
    els.repeatInterval.addEventListener("input", renderRepeatControls);
    els.repeatUntil.addEventListener("change", renderRepeatControls);
    els.repeatMonthday.addEventListener("input", renderRepeatControls);
    $$("#weekdayRow button").forEach((button) => {
      button.addEventListener("click", () => {
        const day = Number(button.dataset.weekday);
        if (app.detailWeekdays.has(day)) app.detailWeekdays.delete(day);
        else app.detailWeekdays.add(day);
        renderWeekdayButtons();
        renderRepeatControls();
      });
    });
    els.detailSave.addEventListener("click", saveTaskDetail);
    els.detailDelete.addEventListener("click", deleteFromDetail);
    els.detailTitle.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        saveTaskDetail();
      }
    });
  }

  function bindOrganizerEvents() {
    $$("[data-close-dialog]", els.organizerDialog).forEach((button) => {
      button.addEventListener("click", () => els.organizerDialog.close());
    });
    els.organizerDialog.addEventListener("click", (event) => {
      if (event.target === els.organizerDialog) els.organizerDialog.close();
    });
    els.addGroupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = els.newGroupName.value.trim();
      if (!name) return;
      if (app.data.groups.some((group) => group.name === name)) {
        showToast("已有同名分组");
        return;
      }
      app.data.groups.push({
        id: uid(),
        name,
        order:
          app.data.groups.reduce(
            (max, group) => Math.max(max, Number.isFinite(group.order) ? group.order : 0),
            -1
          ) + 1,
        collapsed: false
      });
      els.newGroupName.value = "";
      persist();
      render();
      renderOrganizer();
      els.newGroupName.focus();
    });
    els.addTagForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = els.newTagName.value.trim();
      if (!name) return;
      if (app.data.tags.some((tag) => tag.name === name)) {
        showToast("已有同名标签");
        return;
      }
      app.data.tags.push({
        id: uid(),
        name,
        color: els.newTagColor.value.toUpperCase()
      });
      els.newTagName.value = "";
      persist();
      render();
      renderOrganizer();
      els.newTagName.focus();
    });
    els.newTagColor.addEventListener("input", () => {
      syncPaletteSelection(els.tagPalette, els.newTagColor.value);
    });
  }

  function bindConfirmEvents() {
    els.confirmOk.addEventListener("click", () => finishConfirm(true));
    els.confirmCancel.addEventListener("click", () => finishConfirm(false));
    els.confirmDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finishConfirm(false);
    });
    els.confirmDialog.addEventListener("close", () => {
      if (app.confirmResolver) {
        const resolver = app.confirmResolver;
        app.confirmResolver = null;
        resolver(false);
      }
    });
  }

  function resetAppearance() {
    confirmAction({
      title: "恢复默认外观？",
      message: "主题、字体、颜色、透明度、圆角、贴边位置、长标题显示和排序方式都会恢复默认。任务数据不受影响。",
      okLabel: "恢复"
    }).then((ok) => {
      if (!ok) return;
      const dark = app.tokens.themes.dark;
      const settings = app.data.settings;
      settings.theme = "dark";
      settings.fontFamily = app.tokens.defaultFont || "Microsoft YaHei UI";
      settings.fontSize = Number(app.tokens.metrics?.fontSize) || 14;
      settings.fgColor = dark.fg;
      settings.bgColor = dark.surface;
      settings.bgAlpha = dark.surfaceAlpha;
      settings.radius = Number(app.tokens.metrics?.radius) || 14;
      settings.edgePosition = "right";
      settings.sortMode = "manual";
      settings.titleMode = "wrap";
      setupFontList();
      applyAppearance();
      persist(0);
      if (app.edge.mode) {
        flushSave()
          .then(() => api.win.edge("expand"))
          .then(updateEdgeState)
          .catch(() => {});
      }
      render();
      showToast("已恢复默认外观");
    });
  }

  /* ------------------------------------------------------------------------
     Data from main
  ------------------------------------------------------------------------ */

  function handleStateChanged(payload) {
    if (!payload || !payload.state) return;
    commitInlineEdit({ render: false, silent: true });
    clearAllRecentDone();
    app.data = payload.state;
    app.edge.position = app.data.settings.edgePosition || "right";
    els.app.dataset.edge = app.edge.position;

    if (payload.action === "edit-task" && payload.taskId) {
      closeAllOverlays();
      const created = taskById(payload.taskId);
      if (created?.groupId) {
        const group = groupById(created.groupId);
        if (group && group.collapsed) {
          group.collapsed = false;
          persist();
        }
      } else {
        app.ungroupedCollapsed = false;
      }
    }

    applyAppearance();
    render();
    if (payload.action === "edit-task" && payload.taskId) {
      requestAnimationFrame(() => {
        startEdit(payload.taskId, { selectAll: true });
      });
    } else if (payload.action === "imported") {
      closeAllOverlays();
      setupFontList();
      applyAppearance();
      render();
    }
  }

  function handleCommand(payload) {
    const command = payload?.command;
    if (command === "open-appearance") openDrawer();
    else if (command === "open-archive") openArchive();
    else if (command === "open-organizer") openOrganizer();
    else if (command === "new-task") addTask(null);
  }

  function bindApiEvents() {
    api.onStateChanged(handleStateChanged);
    api.onEdgeState(updateEdgeState);
    api.onCommand(handleCommand);
    api.onError((payload) => {
      if (payload?.message) showToast(payload.message);
    });
  }

  function startTimers() {
    setInterval(schedulePulseCheck, 1000);
    setInterval(refreshDueLabels, 30000);
    setInterval(syncEdgeHold, 250);
    setInterval(() => {
      if (!app.data) return;
      els.todayLabel.textContent = dateLabel();
    }, 60000);
  }

  async function init() {
    hydrateIcons();
    bindStaticEvents();
    bindApiEvents();

    try {
      const loaded = await api.state.load();
      if (!loaded?.state || !loaded?.meta) throw new Error("主进程没有返回有效状态");
      app.data = loaded.state;
      app.meta = loaded.meta;
      app.tokens = loaded.meta.tokens;
      app.edge.position = app.data.settings.edgePosition || "right";
      els.app.dataset.edge = app.edge.position;
      setupFontList();
      setupPalettes();
      applyAppearance();
      render();
      const edgeMeta = loaded.meta.window || {};
      updateEdgeState({
        mode: Boolean(edgeMeta.edgeMode),
        collapsed: Boolean(edgeMeta.edgeCollapsed),
        phase: "init",
        position: edgeMeta.edgePosition || app.edge.position,
        offset: edgeMeta.edgeOffset
      });
      startTimers();
      api.ready();
      // A reloaded renderer must clear any edge hold left by the previous page.
      api.win.holdEdge(false).catch(() => {});
      setTimeout(schedulePulseCheck, 700);
      if (app.meta.recovered) {
        showToast(
          app.meta.recoveredFrom === "backup"
            ? "主数据损坏，已从 data.bak.json 恢复"
            : "数据文件损坏，已进入默认状态",
          "",
          null,
          7000
        );
      }
    } catch (error) {
      els.emptyState.hidden = false;
      $(".empty-title", els.emptyState).textContent = "界面启动失败";
      $(".empty-sub", els.emptyState).textContent = error.message || String(error);
      showToast(`加载失败：${error.message || error}`, "", null, 8000);
    }
  }

  init();
})();
