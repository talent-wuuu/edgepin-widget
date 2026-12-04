"use strict";

const { contextBridge, ipcRenderer } = require("electron");

function subscribe(channel, callback) {
  if (typeof callback !== "function") return () => {};
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld("api", {
  state: {
    load: () => ipcRenderer.invoke("state:load"),
    save: (state) => ipcRenderer.invoke("state:save", state),
    export: () => ipcRenderer.invoke("state:export"),
    import: () => ipcRenderer.invoke("state:import")
  },
  win: {
    layer: (layer) => ipcRenderer.invoke("win:layer", layer),
    resize: (width, height) => ipcRenderer.invoke("win:resize", { width, height }),
    minimize: () => ipcRenderer.invoke("win:minimize"),
    edge: (action) => ipcRenderer.invoke("win:edge", action),
    edgeMenu: () => ipcRenderer.invoke("win:edge-menu"),
    holdEdge: (held) => ipcRenderer.invoke("win:edge-hold", held),
    edgeDrag: (phase, point) =>
      ipcRenderer.invoke("win:edge-drag", {
        phase,
        x: point?.x,
        y: point?.y,
        expanded: point?.expanded === true
      }),
    quit: () => ipcRenderer.invoke("app:quit")
  },
  ready: () => ipcRenderer.send("ui:ready"),
  onStateChanged: (callback) => subscribe("state:changed", callback),
  onEdgeState: (callback) => subscribe("edge:state", callback),
  onCommand: (callback) => subscribe("app:command", callback),
  onError: (callback) => subscribe("app:error", callback)
});
