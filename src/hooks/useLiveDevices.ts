import { useEffect, useState } from 'react';

const STORAGE_KEY = 'credit-dir-live-devices-v1';
const CHANNEL_NAME = 'credit-dir-live-devices-channel';
const HEARTBEAT_MS = 3000;
const STALE_MS = 9000;

type DeviceMap = Record<string, number>;

function readActiveDevices(): DeviceMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as DeviceMap;
    const now = Date.now();
    const active: DeviceMap = {};
    for (const [id, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && now - ts < STALE_MS) {
        active[id] = ts;
      }
    }
    return active;
  } catch {
    return {};
  }
}

function writeActiveDevices(map: DeviceMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function useLiveDevices(): number {
  const [deviceCount, setDeviceCount] = useState<number>(1);

  useEffect(() => {
    const sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(CHANNEL_NAME);
      }
    } catch {
      channel = null;
    }

    const syncHeartbeat = () => {
      const map = readActiveDevices();
      map[sessionId] = Date.now();
      writeActiveDevices(map);
      setDeviceCount(Math.max(1, Object.keys(map).length));
      channel?.postMessage({ type: 'sync' });
    };

    const refreshCountOnly = () => {
      const map = readActiveDevices();
      setDeviceCount(Math.max(1, Object.keys(map).length));
    };

    const handleBeforeUnload = () => {
      const map = readActiveDevices();
      delete map[sessionId];
      writeActiveDevices(map);
      channel?.postMessage({ type: 'sync' });
    };

    syncHeartbeat();
    const timer = window.setInterval(syncHeartbeat, HEARTBEAT_MS);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) refreshCountOnly();
    };

    if (channel) {
      channel.onmessage = () => refreshCountOnly();
    }

    window.addEventListener('storage', onStorage);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      handleBeforeUnload();
      channel?.close();
    };
  }, []);

  return deviceCount;
}
