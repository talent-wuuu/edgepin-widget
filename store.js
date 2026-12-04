"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const DATA_VERSION = 1;
const MIN_WINDOW = { width: 240, height: 180 };
const MAX_WINDOW = { width: 900, height: 1000 };
const THEMES = new Set(["dark", "light", "glass"]);
const EDGE_POSITIONS = new Set(["left", "right", "top"]);
const SORT_MODES = new Set(["manual", "due"]);
const TITLE_MODES = new Set(["wrap", "ellipsis"]);
const LAYERS = new Set(["top", "desktop"]);
const REPEAT_FREQS = new Set(["none", "daily", "weekly", "monthly"]);

function readTokens() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "tokens.json"), "utf8"));
  } catch {
    return {};
  }
}

const TOKENS = readTokens();
const DARK = TOKENS.themes?.dark || {};

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function clampInt(value, min, max, fallback) {
  return Math.round(clamp(value, min, max, fallback));
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function deepMerge(base, override) {
  if (Array.isArray(base)) {
    return Array.isArray(override) ? override.slice() : base.slice();
  }
  if (!isPlainObject(base)) {
    return override === undefined ? base : override;
  }
  const out = { ...base };
  if (!isPlainObject(override)) return out;
  for (const [key, value] of Object.entries(override)) {
    if (Object.prototype.hasOwnProperty.call(base, key)) {
      out[key] = deepMerge(base[key], value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function uid() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return crypto.randomBytes(16).toString("hex");
}

function defaultSettings() {
  return {
    theme: "dark",
    fontFamily: TOKENS.defaultFont || "Microsoft YaHei UI",
    fontSize: clampInt(TOKENS.metrics?.fontSize, 12, 24, 14),
    fgColor: DARK.fg || "#E8E8E8",
    bgColor: DARK.surface || "#1C1C1E",
    bgAlpha: clamp(DARK.surfaceAlpha, 0, 1, 0.72),
    radius: clampInt(TOKENS.metrics?.radius, 0, 28, 14),
    edgePosition: "right",
    edgeOffset: 0.5,
    sortMode: "manual",
    titleMode: "wrap",
    window: {
      width: 320,
      height: 420,
      x: null,
      y: null,
      layer: "top"
    }
  };
}

function defaultRepeat() {
  return {
    freq: "none",
    interval: 1,
    weekdays: [],
    monthDay: null,
    until: null
  };
}

function defaultState() {
  return {
    version: DATA_VERSION,
    settings: defaultSettings(),
    groups: [],
    tags: [],
    tasks: []
  };
}

function sanitizeHex(value, fallback) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return (
      "#" +
      trimmed
        .slice(1)
        .split("")
        .map((c) => c + c)
        .join("")
    ).toUpperCase();
  }
  return fallback;
}

function cleanString(value, max = 500) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").slice(0, max);
}

function isValidYmd(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function cleanDate(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const text = value.trim();
  const datePart = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ]|$)/);
  if (!datePart) return null;
  if (!isValidYmd(Number(datePart[1]), Number(datePart[2]), Number(datePart[3]))) {
    return null;
  }
  return Number.isFinite(Date.parse(text)) ? text : null;
}

function cleanDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return isValidYmd(year, month, day) ? value : null;
}

function sanitizeSettings(input) {
  const defaults = defaultSettings();
  const source = isPlainObject(input) ? input : {};
  const theme = THEMES.has(source.theme) ? source.theme : defaults.theme;
  const preset = TOKENS.themes?.[theme] || DARK;
  const windowSource = isPlainObject(source.window) ? source.window : {};

  return {
    theme,
    fontFamily:
      typeof source.fontFamily === "string" && source.fontFamily.trim()
        ? cleanString(source.fontFamily, 120)
        : defaults.fontFamily,
    fontSize: clampInt(source.fontSize, 12, 24, defaults.fontSize),
    fgColor: sanitizeHex(source.fgColor, preset.fg || defaults.fgColor),
    bgColor: sanitizeHex(source.bgColor, preset.surface || defaults.bgColor),
    bgAlpha: clamp(source.bgAlpha, 0, 1, defaults.bgAlpha),
    radius: clampInt(source.radius, 0, 28, defaults.radius),
    edgePosition: EDGE_POSITIONS.has(source.edgePosition)
      ? source.edgePosition
      : defaults.edgePosition,
    edgeOffset: clamp(source.edgeOffset, 0, 1, defaults.edgeOffset),
    sortMode: SORT_MODES.has(source.sortMode) ? source.sortMode : defaults.sortMode,
    titleMode: TITLE_MODES.has(source.titleMode) ? source.titleMode : defaults.titleMode,
    window: {
      width: clampInt(windowSource.width, MIN_WINDOW.width, MAX_WINDOW.width, 320),
      height: clampInt(windowSource.height, MIN_WINDOW.height, MAX_WINDOW.height, 420),
      x:
        windowSource.x !== null && windowSource.x !== undefined && Number.isFinite(Number(windowSource.x))
          ? Math.round(Number(windowSource.x))
          : null,
      y:
        windowSource.y !== null && windowSource.y !== undefined && Number.isFinite(Number(windowSource.y))
          ? Math.round(Number(windowSource.y))
          : null,
      layer: LAYERS.has(windowSource.layer) ? windowSource.layer : "top"
    }
  };
}

function sanitizeGroup(input, index) {
  if (!isPlainObject(input)) return null;
  const name = cleanString(input.name, 80).trim();
  if (!name) return null;
  return {
    id: typeof input.id === "string" && input.id ? input.id : uid(),
    name,
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : index,
    collapsed: input.collapsed === true
  };
}

function sanitizeTag(input) {
  if (!isPlainObject(input)) return null;
  const name = cleanString(input.name, 40).trim();
  if (!name) return null;
  return {
    id: typeof input.id === "string" && input.id ? input.id : uid(),
    name,
    color: sanitizeHex(input.color, "#7E9BFF")
  };
}

function sanitizeRepeat(input) {
  const base = defaultRepeat();
  if (!isPlainObject(input)) return base;
  const freq = REPEAT_FREQS.has(input.freq) ? input.freq : "none";
  if (freq === "none") return base;
  const weekdays = Array.isArray(input.weekdays)
    ? [...new Set(input.weekdays.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7))].sort()
    : [];
  return {
    freq,
    interval: clampInt(input.interval, 1, 99, 1),
    weekdays: freq === "weekly" && weekdays.length ? weekdays : freq === "weekly" ? [1] : [],
    monthDay:
      freq === "monthly"
        ? clampInt(input.monthDay, 1, 31, new Date().getDate())
        : null,
    until: cleanDateOnly(input.until)
  };
}

function sanitizeTask(input, index, groupIds, tagIds) {
  if (!isPlainObject(input)) return null;
  let title = cleanString(input.title ?? input.text, 500);
  if (!title.trim() && !input.__new) return null;

  const done = input.done === true || input.completed === true;
  let doneAt = cleanDate(input.doneAt ?? input.completedAt);
  if (done && !doneAt) doneAt = new Date().toISOString();
  if (!done) doneAt = null;

  let priority = Number(input.priority);
  if (!Number.isInteger(priority) || priority < 0 || priority > 3) {
    if (input.priority === "high") priority = 3;
    else if (input.priority === "medium" || input.priority === "mid") priority = 2;
    else if (input.priority === "low") priority = 1;
    else priority = 0;
  }

  const rawGroup = input.groupId ?? input.group;
  const groupId = typeof rawGroup === "string" && groupIds.has(rawGroup) ? rawGroup : null;

  const rawTags = Array.isArray(input.tagIds) ? input.tagIds : [];
  const taskTags = [...new Set(rawTags.filter((id) => typeof id === "string" && tagIds.has(id)))];

  return {
    id: typeof input.id === "string" && input.id ? input.id : uid(),
    title,
    done,
    doneAt,
    note: cleanString(input.note, 5000),
    due: cleanDate(input.due ?? input.deadline),
    priority,
    groupId,
    tagIds: taskTags,
    repeat: sanitizeRepeat(input.repeat),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : index,
    createdAt: cleanDate(input.createdAt) || new Date().toISOString()
  };
}

function sanitizeState(input) {
  const merged = deepMerge(defaultState(), isPlainObject(input) ? input : {});
  const settings = sanitizeSettings(merged.settings);

  const groups = [];
  const groupIds = new Set();
  (Array.isArray(merged.groups) ? merged.groups : []).forEach((raw, index) => {
    const group = sanitizeGroup(raw, index);
    if (group && !groupIds.has(group.id)) {
      groupIds.add(group.id);
      groups.push(group);
    }
  });
  groups.sort((a, b) => a.order - b.order);

  const tags = [];
  const tagIds = new Set();
  (Array.isArray(merged.tags) ? merged.tags : []).forEach((raw) => {
    const tag = sanitizeTag(raw);
    if (tag && !tagIds.has(tag.id)) {
      tagIds.add(tag.id);
      tags.push(tag);
    }
  });

  const tasks = [];
  const taskIds = new Set();
  (Array.isArray(merged.tasks) ? merged.tasks : []).forEach((raw, index) => {
    const task = sanitizeTask(raw, index, groupIds, tagIds);
    if (task && !taskIds.has(task.id)) {
      taskIds.add(task.id);
      tasks.push(task);
    }
  });
  tasks.sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));

  return {
    version: DATA_VERSION,
    settings,
    groups,
    tags,
    tasks
  };
}

class Store {
  constructor(options = {}) {
    this.dir = options.dir;
    this.file = path.join(this.dir, "data.json");
    this.backupFile = path.join(this.dir, "data.bak.json");
    this.lastSavedAt = null;
    this.lastError = null;
    this.skipBackupOnce = false;
  }

  ensureDir() {
    fs.mkdirSync(this.dir, { recursive: true });
  }

  readJson(file) {
    const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(text);
  }

  loadBackup() {
    try {
      if (!fs.existsSync(this.backupFile)) return null;
      return sanitizeState(this.readJson(this.backupFile));
    } catch (error) {
      this.lastError = error;
      return null;
    }
  }

  load() {
    try {
      this.ensureDir();
    } catch (error) {
      this.lastError = error;
      return {
        ok: false,
        fatal: true,
        blocked: true,
        fresh: false,
        recovered: false,
        state: defaultState(),
        error
      };
    }

    if (!fs.existsSync(this.file)) {
      return {
        ok: true,
        fatal: false,
        blocked: false,
        state: defaultState(),
        recovered: false,
        fresh: true
      };
    }

    let text;
    try {
      text = fs.readFileSync(this.file, "utf8");
    } catch (error) {
      // A read failure may be transient (lock, permissions, removable media).
      // Keep the app away from the file instead of overwriting it.
      this.lastError = error;
      return {
        ok: false,
        fatal: false,
        blocked: true,
        fresh: false,
        recovered: false,
        state: defaultState(),
        error
      };
    }

    try {
      const parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
      return {
        ok: true,
        fatal: false,
        blocked: false,
        state: sanitizeState(parsed),
        recovered: false,
        fresh: false
      };
    } catch (error) {
      this.lastError = error;
      const corrupt = path.join(this.dir, `data.corrupt-${Date.now()}.json`);
      try {
        fs.copyFileSync(this.file, corrupt);
      } catch {
        // Keep the original in place even if a safety copy cannot be made.
      }

      const backup = this.loadBackup();
      if (backup) {
        this.skipBackupOnce = true;
        return {
          ok: true,
          fatal: false,
          blocked: false,
          state: backup,
          recovered: true,
          recoveredFrom: "backup",
          corruptFile: corrupt,
          error
        };
      }

      return {
        ok: false,
        fatal: false,
        blocked: true,
        fresh: false,
        recovered: false,
        state: defaultState(),
        corruptFile: corrupt,
        error
      };
    }
  }

  save(input) {
    const state = sanitizeState(input);
    const stamp = new Date();
    const json = JSON.stringify(state, null, 2) + "\n";
    const tmp = path.join(this.dir, `.data.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`);

    try {
      this.ensureDir();
      if (fs.existsSync(this.file) && !this.skipBackupOnce) {
        fs.copyFileSync(this.file, this.backupFile);
      }
      const fd = fs.openSync(tmp, "w");
      try {
        fs.writeFileSync(fd, json, "utf8");
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, this.file);
      this.skipBackupOnce = false;
      this.lastSavedAt = stamp.toISOString();
      this.lastError = null;
      return { ok: true, state, savedAt: this.lastSavedAt };
    } catch (error) {
      this.lastError = error;
      try {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
      } catch {
        // Ignore cleanup errors; the next write uses a fresh temp name.
      }
      return { ok: false, error: error.message || String(error), state };
    }
  }

  importFromFile(sourceFile) {
    const parsed = this.readJson(sourceFile);
    const state = sanitizeState(parsed);
    const result = this.save(state);
    if (!result.ok) throw new Error(result.error);
    return result.state;
  }

  exportToFile(targetFile, state) {
    const safe = sanitizeState(state);
    const json = JSON.stringify(safe, null, 2) + "\n";
    const tmp = `${targetFile}.tmp`;
    fs.writeFileSync(tmp, json, "utf8");
    fs.renameSync(tmp, targetFile);
    return { ok: true, file: targetFile };
  }
}

module.exports = {
  Store,
  defaultState,
  defaultSettings,
  sanitizeState,
  TOKENS,
  DATA_VERSION,
  MIN_WINDOW,
  MAX_WINDOW
};
