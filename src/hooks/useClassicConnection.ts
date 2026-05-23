import { useRef } from 'react';
import RNBluetoothClassic from 'react-native-bluetooth-classic';
import { useBluetoothStore } from '@/src/store/bluetoothStore';
import { useRouter } from 'expo-router';

type Removable = { remove: () => void };

export function useClassicConnection() {
  const { setConnectedDevice, setConnecting, addLog, pushToBuffer } = useBluetoothStore();
  const router = useRouter();
  const subscriptionRef = useRef<Removable | null>(null);

  const clearSubscription = () => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
  };

  const connect = async (deviceId: string) => {
    try {
      setConnecting(true);
      router.push('/terminal');
      addLog(`Connecting to ${deviceId}...`);

      const connected = await RNBluetoothClassic.connectToDevice(deviceId, { delimiter: '\n' });

      const disconnectFn = async () => {
        clearSubscription();
        await connected.disconnect().catch(() => {});
        setConnectedDevice(null);
      };

      setConnectedDevice(connected, 'classic', disconnectFn);
      addLog(`Connected: ${connected.name}`);

      subscriptionRef.current = connected.onDataReceived((event) => {
        try {
          pushToBuffer(`Data: ${event.data.trim()}`);
        } catch (err: any) {
          pushToBuffer(`Error: ${err.message || String(err)}`, 'error');
        }
      });
    } catch (err: any) {
      addLog(`Classic connection failed: ${err.message || 'Unknown error.'}`, 'error');
      clearSubscription();
      setConnecting(false);
    }
  };

  return { connect };
}
