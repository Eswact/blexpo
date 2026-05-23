import { useState } from 'react';
import { ActivityAction, startActivityAsync } from 'expo-intent-launcher';
import RNBluetoothClassic, { BluetoothDevice } from 'react-native-bluetooth-classic';
import { requestBluetoothPermissions } from '@/src/services/permissions';

export type ClassicScanError = 'bluetooth_disabled' | 'permission_denied' | null;

export function useClassicScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [error, setError] = useState<ClassicScanError>(null);

  const startScan = async () => {
    setError(null);
    setIsScanning(true);
    setDevices([]);

    const hasPermissions = await requestBluetoothPermissions();
    if (!hasPermissions) {
      setError('permission_denied');
      setIsScanning(false);
      return;
    }

    try {
      const discovered = await RNBluetoothClassic.startDiscovery();
      const unique = discovered.filter(
        (d, i, self) => self.findIndex((x) => x.id === d.id) === i
      );
      setDevices(unique);
    } catch (err: any) {
      if (err.message?.includes('Bluetooth mAdapter is not enabled')) {
        setError('bluetooth_disabled');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const openErrorSettings = async () => {
    if (error === 'bluetooth_disabled') {
      await startActivityAsync(ActivityAction.BLUETOOTH_SETTINGS);
    }
    setError(null);
  };

  return { isScanning, devices, error, startScan, openErrorSettings };
}
