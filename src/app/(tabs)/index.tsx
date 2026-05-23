import BleScanner from '@/src/components/bleScanner';
import ClassicScanner from '@/src/components/classicScanner';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export default function Index() {
  const [isBle, setIsBle] = useState(false);

  return (
    <View className="flex-1 bg-bg dark:bg-darkBg">
      <View className="w-full px-6 pt-6 pb-2 flex-row items-center justify-center gap-4">
        <TouchableOpacity
          onPress={() => setIsBle(false)}
          className={`flex-1 py-2 px-4 rounded ${!isBle ? 'bg-main' : 'bg-main/25'}`}
        >
          <Text className="text-xl font-bold text-center text-darkText">Classic</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setIsBle(true)}
          className={`flex-1 py-2 px-4 rounded ${isBle ? 'bg-main' : 'bg-main/25'}`}
        >
          <Text className="text-xl font-bold text-center text-darkText">BLE</Text>
        </TouchableOpacity>
      </View>
      <View className="flex-1 w-full">
        {isBle ? <BleScanner /> : <ClassicScanner />}
      </View>
    </View>
  );
}
