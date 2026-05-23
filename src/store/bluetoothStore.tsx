import { Device } from 'react-native-ble-plx';
import { BluetoothDevice } from 'react-native-bluetooth-classic';
import { create } from 'zustand';

interface Log {
  msg: string;
  type: 'error' | 'success' | null;
}

interface BluetoothState {
  connectedDevice: BluetoothDevice | Device | null;
  deviceType: 'ble' | 'classic' | null;
  disconnect: (() => Promise<void>) | null;
  isConnecting: boolean;
  logs: Log[];
  buffer: Log[];

  setConnectedDevice: (
    device: BluetoothDevice | Device | null,
    type?: 'ble' | 'classic' | null,
    disconnectFn?: (() => Promise<void>) | null
  ) => void;
  setConnecting: (value: boolean) => void;
  addLog: (msg: string, type?: 'error' | 'success' | null) => void;
  clearLogs: () => void;
  pushToBuffer: (msg: string, type?: 'error' | 'success' | null) => void;
  flushBuffer: () => void;
}

const MAX_LOGS = 40;
const timestamp = () => new Date().toLocaleTimeString();

export const useBluetoothStore = create<BluetoothState>((set) => ({
  connectedDevice: null,
  deviceType: null,
  disconnect: null,
  isConnecting: false,
  logs: [],
  buffer: [],

  setConnectedDevice: (device, type = null, disconnectFn = null) =>
    set({ connectedDevice: device, deviceType: type, disconnect: disconnectFn, isConnecting: false }),

  setConnecting: (value) => set({ isConnecting: value }),

  addLog: (msg, type = null) =>
    set((state) => ({
      logs: [...state.logs.slice(-MAX_LOGS), { msg: `${timestamp()}: ${msg}`, type }],
    })),

  clearLogs: () => set({ logs: [], buffer: [] }),

  pushToBuffer: (msg, type = null) =>
    set((state) => ({
      buffer: [...state.buffer, { msg: `${timestamp()}: ${msg}`, type }],
    })),

  flushBuffer: () =>
    set((state) => ({
      logs: [...state.logs.slice(-MAX_LOGS), ...state.buffer],
      buffer: [],
    })),
}));
