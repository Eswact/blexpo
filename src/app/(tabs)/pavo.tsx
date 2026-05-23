import Splash from '@/src/components/splash';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { NativeEventEmitter, NativeModules, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

type PavoResult = Record<string, unknown>;

const { PavoModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(PavoModule);

const actions = [
  {
    key: 'deviceInfo',
    label: 'Get Device Info',
    description: 'Retrieves device information including serial number, fingerprint, terminal settings, and the list of connected terminals.',
    icon: 'hardware-chip-outline',
  },
  {
    key: 'enterFlight',
    label: 'Enter Flight Mode',
    description: 'Puts the POS terminal into flight mode, disabling all wireless communications including Bluetooth, Wi-Fi, and cellular.',
    icon: 'airplane-outline',
  },
  {
    key: 'exitFlight',
    label: 'Exit Flight Mode',
    description: 'Restores normal operation after flight mode, re-enabling all wireless communications on the terminal.',
    icon: 'wifi-outline',
  },
] as const;

export default function PavoScreen() {
  const [lastResult, setLastResult] = useState<PavoResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const sub = eventEmitter.addListener('PAVO_RESULT', (data: string) => {
      try {
        setLastResult(JSON.parse(data));
      } catch {
        setLastResult({ raw: data });
      }
      setIsLoading(false);
    });

    PavoModule?.getPendingResult()
      .then((pending: string | null) => {
        if (pending) {
          try {
            setLastResult(JSON.parse(pending));
          } catch {
            setLastResult({ raw: pending });
          }
        }
      })
      .catch(() => {});

    return () => sub.remove();
  }, []);

  const launchIntent = async (action: string, extrasJson?: string) => {
    if (Platform.OS !== 'android') return;
    try {
      setIsLoading(true);
      setLastResult(null);
      await PavoModule.launchPavoIntent(action, extrasJson ?? null);
    } catch {
      setIsLoading(false);
    }
  };

  const handleAction = (key: typeof actions[number]['key']) => {
    if (key === 'deviceInfo') {
      launchIntent('pavopay.intent.action.get.device.info', JSON.stringify({
        DeviceInfo: {
          AdditionalInfo: {
            serialNumber: true,
            fingerPrint: true,
            terminalSettings: true,
            listTerminals: true,
          },
        },
      }));
    } else if (key === 'enterFlight') {
      launchIntent('pavopay.intent.action.enter.inflight.mode');
    } else if (key === 'exitFlight') {
      launchIntent('pavopay.intent.action.exit.inflight.mode');
    }
  };

  return (
    <View className="flex-1 w-full bg-bg dark:bg-darkBg">
      {isLoading && <Splash />}

      <Text className="text-2xl text-center font-bold text-third pt-4 pb-2">Pavo Actions</Text>

      <ScrollView className="flex-1 w-full px-4 pt-2">
        <View className="flex-col gap-3 pb-6">
          {actions.map((action) => (
            <View
              key={action.key}
              className="bg-surface dark:bg-darkSurface border border-main/20 rounded-xl overflow-hidden"
            >
              <View className="flex-row items-center gap-3 px-4 pt-4 pb-3">
                <View className="w-9 h-9 rounded-full bg-main/10 items-center justify-center">
                  <Text className="text-main">
                    <Ionicons name={action.icon as any} size={18} />
                  </Text>
                </View>
                <Text className="text-base font-bold text-text dark:text-darkText flex-1">
                  {action.label}
                </Text>
              </View>

              <Text className="text-xs text-text/60 dark:text-darkText/60 px-4 pb-3 leading-5">
                {action.description}
              </Text>

              <TouchableOpacity
                onPress={() => handleAction(action.key)}
                disabled={isLoading}
                className={`mx-4 mb-4 py-2.5 rounded-lg items-center ${isLoading ? 'bg-main/40' : 'bg-main'}`}
              >
                <Text className="text-white font-semibold text-sm">{action.label}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      {lastResult && (
        <View className="absolute top-0 left-0 bg-black/60 w-full h-full justify-center items-center p-4">
          <View className="bg-bg dark:bg-darkSurface w-full rounded-xl overflow-hidden">
            <View className="flex-row items-center justify-between px-4 py-3 border-b border-main/20">
              <Text className="text-base font-bold text-text dark:text-darkText">Result</Text>
              <TouchableOpacity onPress={() => setLastResult(null)} className="p-1">
                <Text className="text-text dark:text-darkText">
                  <Ionicons name="close" size={22} />
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView className="max-h-96 p-4">
              <Text className="text-sm text-text dark:text-darkText font-mono" selectable>
                {JSON.stringify(lastResult, null, 2)}
              </Text>
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}
