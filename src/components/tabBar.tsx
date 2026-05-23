import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

const tabs = [
  { name: '/', icon: 'home-outline', label: 'Home' },
  { name: '/pavo', icon: 'terminal-outline', label: 'Pavo' },
] as const;

export default function TabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const isActive = (name: string) => pathname === name;

  return (
    <View className="w-full flex-row justify-around items-center h-16 pt-2 bg-white/50 dark:bg-black/5">
      {tabs.map((tab) => (
        <Pressable
          key={tab.name}
          onPress={() => router.push(tab.name)}
          className="flex-1 flex flex-col items-center"
        >
            <Text className={`${isActive(tab.name) ? 'text-second dark:text-third' : 'text-main dark:text-darkText'}`}>
                <Ionicons
                    name={tab.icon}
                    size={24}
                />
            </Text>
            <Text className={`text-xs ${isActive(tab.name) ? 'text-second dark:text-third' : 'text-main dark:text-darkText'}`}>{tab.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
