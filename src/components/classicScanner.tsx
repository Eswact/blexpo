import { useClassicConnection } from '@/src/hooks/useClassicConnection';
import { useClassicScanner } from '@/src/hooks/useClassicScanner';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { BluetoothDevice } from 'react-native-bluetooth-classic';

const ERROR_MESSAGES: Record<string, string> = {
  bluetooth_disabled: 'Bluetooth is turned off. Please enable Bluetooth to scan.',
  permission_denied: 'Required permissions were denied. Please grant permissions in device settings.',
};

const ClassicScanner = () => {
  const { isScanning, devices, error, startScan, openErrorSettings } = useClassicScanner();
  const { connect } = useClassicConnection();

  return (
    <View className="flex-1 p-5 bg-bg dark:bg-darkBg">
      <Text className="text-text dark:text-darkText text-2xl font-bold mb-6">
        Classic Bluetooth Scanner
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
        onPress={startScan}
        disabled={isScanning}
      >
        {isScanning ? (
          <View className="flex-row items-center gap-2">
            <ActivityIndicator color="#fff" />
            <Text className="text-white text-lg font-bold">Scanning...</Text>
          </View>
        ) : (
          <Text className="text-white text-lg font-bold">Scan Classic Bluetooth</Text>
        )}
      </TouchableOpacity>

      <Text className="text-center text-lg text-text dark:text-darkText mb-4">
        Found: {devices.length} device{devices.length !== 1 ? 's' : ''}
      </Text>

      <ScrollView>
        {devices.map((device: BluetoothDevice) => (
          <TouchableOpacity
            key={device.id}
            onPress={() => connect(device.id)}
            className="bg-white/20 dark:bg-white/10 p-4 rounded-md mb-2"
          >
            <Text className="font-bold text-text dark:text-darkText">
              {device.name || 'Unknown Device'}
            </Text>
            <Text className="text-sm text-text/50 dark:text-darkText/50">{device.id}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default ClassicScanner;
