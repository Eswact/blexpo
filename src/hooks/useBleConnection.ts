import { useRef } from 'react';
import { Characteristic, Device } from 'react-native-ble-plx';
import { Buffer } from 'buffer';
import { useBluetoothStore } from '@/src/store/bluetoothStore';
import { useRouter } from 'expo-router';

type Removable = { remove: () => void };

export function useBleConnection() {
  const { setConnectedDevice, setConnecting, addLog, pushToBuffer } = useBluetoothStore();
  const router = useRouter();
  const subscriptionsRef = useRef<Removable[]>([]);

  const clearSubscriptions = () => {
    subscriptionsRef.current.forEach((s) => s.remove());
    subscriptionsRef.current = [];
  };

  const connect = async (device: Device) => {
    try {
      setConnecting(true);
      router.push('/terminal');
      addLog(`Connecting to ${device.name || device.id}...`);

      const connected = await device.connect();
      await connected.discoverAllServicesAndCharacteristics();

      const disconnectFn = async () => {
        clearSubscriptions();
        await connected.cancelConnection().catch(() => {});
        setConnectedDevice(null);
      };

      setConnectedDevice(connected, 'ble', disconnectFn);
      addLog(`Connected: ${connected.name}`);

      connected.onDisconnected((err, disconnected) => {
        if (err) addLog(`Connection lost: ${err.message}`, 'error');
        else addLog(`Disconnected: ${disconnected?.name || disconnected?.id}`);
        clearSubscriptions();
        setConnectedDevice(null);
      });

      const services = await connected.services();
      const notifiable: { char: Characteristic; serviceUuid: string }[] = [];

      for (const service of services) {
        const chars = await connected.characteristicsForService(service.uuid);
        chars.forEach((c) => {
          if (c.isNotifiable || c.isIndicatable) {
            notifiable.push({ char: c, serviceUuid: service.uuid });
          }
        });
      }

      if (notifiable.length > 0) {
        addLog(`Found ${notifiable.length} notifiable characteristic(s), subscribing...`);
        notifiable.forEach(({ char, serviceUuid }) => {
          try {
            const sub = connected.monitorCharacteristicForService(
              serviceUuid,
              char.uuid,
              (err, c) => {
                if (err) {
                  if (err.message?.includes('cancelled') || err.message?.includes('destroyed')) return;
                  pushToBuffer(`[${char.uuid.slice(0, 8)}] Error: ${err.message}`, 'error');
                  return;
                }
                if (!c) return;
                if (!c.value) {
                  pushToBuffer(`[${char.uuid.slice(0, 8)}] Notify: (empty payload)`);
                  return;
                }
                const text = Buffer.from(c.value, 'base64').toString('utf8');
                pushToBuffer(`Data: ${text}`);
              }
            );
            subscriptionsRef.current.push(sub);
            addLog(`Subscribed: ${char.uuid.slice(0, 8)}...`);
          } catch (e) {
            addLog(`Failed to subscribe to [${char.uuid}]: ${e}`, 'error');
          }
        });
      } else {
        addLog('No notifiable characteristics found, attempting readable characteristics...');
        for (const service of services) {
          const chars = await connected.characteristicsForService(service.uuid);
          for (const char of chars) {
            if (char.isReadable) {
              const value = await connected
                .readCharacteristicForService(service.uuid, char.uuid)
                .catch(() => null);
              if (value?.value) {
                const text = Buffer.from(value.value, 'base64').toString('utf8');
                pushToBuffer(`Read [${char.uuid.slice(0, 8)}]: ${text}`);
              }
            }
          }
        }
      }
    } catch (err: any) {
      addLog(`BLE connection failed: ${err.message}`, 'error');
      clearSubscriptions();
      setConnecting(false);
      setConnectedDevice(null);
    }
  };

  return { connect };
}
