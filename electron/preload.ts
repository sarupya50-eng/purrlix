import { contextBridge, ipcRenderer } from 'electron';
import type { PurrlixBridge } from '../src/shared/types';

const bridge: PurrlixBridge = {
  window: {
    minimize: () => ipcRenderer.send('purrlix:window:minimize'),
    toggleMaximize: () => ipcRenderer.send('purrlix:window:toggle-maximize'),
    close: () => ipcRenderer.send('purrlix:window:close'),
    isMaximized: () => ipcRenderer.invoke('purrlix:window:is-maximized'),
  },
};

contextBridge.exposeInMainWorld('purrlix', bridge);
