import { useBleConnection } from '@/src/hooks/useBleConnection';
import { useBleScanner } from '@/src/hooks/useBleScanner';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Device } from 'react-native-ble-plx';

const ERROR_MESSAGES: Record<string, string> = {
  location_disabled: 'Location services are disabled. BLE scanning requires location to be enabled.',
  bluetooth_disabled: 'Bluetooth is turned off. Please enable Bluetooth to scan.',
  permission_denied: 'Required permissions were denied. Please grant permissions in device settings.',
};

const BleScanner = () => {
  const { isScanning, devices, error, startScan, stopScan, openErrorSettings } = useBleScanner();
  const { connect } = useBleConnection();

  return (
    <View className="flex-1 p-5 bg-bg dark:bg-darkBg">
      <Text className="text-text dark:text-darkText text-2xl font-bold mb-6">
        BLE Scanner
      </Text>

      {error && (
        <View className="bg-cancel/10 border border-cancel rounded-md p-3 mb-4">
          <Text className="text-cancel text-sm font-semibold">{ERROR_MESSAGES[error]}</Text>
          {error !== 'permission_denied' && (
            <TouchableOpacity onPress={openErrorSettings} className="mt-2">
              <Text className="text-main dark:text-fourth underline text-sm">Open Settings</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity
        className={`items-center p-4 rounded-md mb-4 ${isScanning ? 'bg-main/50' : 'bg-main'}`}
        onPress={isScanning ? stopScan : startScan}
      >
        {isScanning ? (
          <View className="flex-row items-center gap-2">
            <ActivityIndicator color="#fff" />
            <Text className="text-white text-lg font-bold">Scanning... (Tap to stop)</Text>
          </View>
        ) : (
          <Text className="text-white text-lg font-bold">Scan BLE Devices</Text>
        )}
      </TouchableOpacity>

      <Text className="text-center text-lg text-text dark:text-darkText mb-4">
        Found: {devices.length} device{devices.length !== 1 ? 's' : ''}
      </Text>

      <ScrollView>
        {devices.map((device: Device) => (
          <TouchableOpacity
            key={device.id}
            onPress={() => connect(device)}
            className="bg-white/20 dark:bg-white/10 p-4 rounded-md mb-2"
          >
            <Text className="font-bold text-text dark:text-darkText">
              {device.name || device.localName || 'Unknown Device'}
            </Text>
            <Text className="text-sm text-text/50 dark:text-darkText/50">{device.id}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default BleScanner;
