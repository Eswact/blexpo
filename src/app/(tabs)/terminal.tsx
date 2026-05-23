import { useBluetoothStore } from '@/src/store/bluetoothStore';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function TerminalScreen() {
  const router = useRouter();
  const { logs, connectedDevice, disconnect, isConnecting } = useBluetoothStore();
  const scrollViewRef = useRef<ScrollView>(null);
  const clearLogsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasConnectedRef = useRef(false);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      useBluetoothStore.getState().flushBuffer();
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }, 200);
    return () => clearTimeout(id);
  }, [logs]);

  useEffect(() => {
    if (connectedDevice) {
      wasConnectedRef.current = true;
    } else if (wasConnectedRef.current && isFocusedRef.current) {
      wasConnectedRef.current = false;
      router.back();
    }
  }, [connectedDevice]);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      if (clearLogsTimeoutRef.current) {
        clearTimeout(clearLogsTimeoutRef.current);
        clearLogsTimeoutRef.current = null;
      }

      return () => {
        isFocusedRef.current = false;
        const state = useBluetoothStore.getState();
        if (state.connectedDevice && state.disconnect) {
          state.addLog('Disconnecting...');
          state.disconnect().catch(() => {});
        }
        clearLogsTimeoutRef.current = setTimeout(() => {
          useBluetoothStore.getState().clearLogs();
          clearLogsTimeoutRef.current = null;
        }, 1000);
      };
    }, [])
  );

  const handleDisconnect = async () => {
    const state = useBluetoothStore.getState();
    if (state.disconnect) {
      state.addLog('Disconnecting...');
      await state.disconnect().catch(() => {});
    }
  };

  return (
    <View className="flex-1">
      <View className="w-full p-6 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-4">
          <Text className="text-text dark:text-darkText">
            <Ionicons name="arrow-back" size={28} />
          </Text>
          <Text className="text-xl font-bold text-text dark:text-darkText">Terminal</Text>
        </TouchableOpacity>
        {connectedDevice && (
          <TouchableOpacity
            onPress={handleDisconnect}
            className="px-3 py-1.5 rounded-md bg-cancel"
          >
            <Text className="text-white text-sm font-semibold">Disconnect</Text>
          </TouchableOpacity>
        )}
      </View>

      <View className="flex-1 bg-black p-4">
        {isConnecting ? (
          <View className="flex-1 items-center justify-center gap-3">
            <ActivityIndicator size="large" color="#858AE3" />
            <Text className="text-green-400 font-mono opacity-70">Connecting...</Text>
          </View>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            showsVerticalScrollIndicator
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {logs.length === 0 ? (
              <Text className="text-green-400 font-mono mb-1 opacity-50">
                Terminal ready — waiting for connection...
              </Text>
            ) : (
              logs.map((line, index) => (
                <Text
                  key={index}
                  className={`font-mono mb-1 ${
                    line.type === 'error' ? 'text-red-400' : 'text-green-400'
                  }`}
                >
                  {line.msg}
                </Text>
              ))
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}
