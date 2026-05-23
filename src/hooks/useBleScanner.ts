import { useEffect, useRef, useState } from 'react';
import { ActivityAction, startActivityAsync } from 'expo-intent-launcher';
import { Device } from 'react-native-ble-plx';
import { bleManager } from '@/src/services/bleManager';
import { requestBluetoothPermissions } from '@/src/services/permissions';

export type BleScanError = 'location_disabled' | 'bluetooth_disabled' | 'permission_denied' | null;

const SCAN_DURATION_MS = 10000;

export function useBleScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [error, setError] = useState<BleScanError>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
      bleManager.stopDeviceScan();
    };
  }, []);

  const startScan = async () => {
    setError(null);

    const hasPermissions = await requestBluetoothPermissions();
    if (!hasPermissions) {
      setError('permission_denied');
      return;
    }

    setDevices([]);
    setIsScanning(true);

    bleManager.startDeviceScan(null, null, (scanError, device) => {
      if (scanError) {
        setIsScanning(false);
        if (scanError.message.includes('Location services are disabled')) {
          setError('location_disabled');
        } else if (scanError.message.includes('BluetoothLE is powered off')) {
          setError('bluetooth_disabled');
        }
        return;
      }

      if (device?.isConnectable) {
        setDevices((prev) =>
          prev.some((d) => d.id === device.id) ? prev : [...prev, device]
        );
      }
    });

    scanTimeoutRef.current = setTimeout(() => {
      bleManager.stopDeviceScan();
      setIsScanning(false);
    }, SCAN_DURATION_MS);
  };

  const stopScan = () => {
    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    bleManager.stopDeviceScan();
    setIsScanning(false);
  };

  const openErrorSettings = async () => {
    if (error === 'location_disabled') {
      await startActivityAsync(ActivityAction.LOCATION_SOURCE_SETTINGS);
    } else if (error === 'bluetooth_disabled') {
      await startActivityAsync(ActivityAction.BLUETOOTH_SETTINGS);
    }
    setError(null);
  };

  return { isScanning, devices, error, startScan, stopScan, openErrorSettings };
}
