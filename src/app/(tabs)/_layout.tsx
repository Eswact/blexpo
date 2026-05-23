import TabBar from '@/src/components/tabBar';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Layout() {
  return (
    <SafeAreaView className="flex-1 w-full h-full flex flex-col bg-bg dark:bg-darkBg">
      <StatusBar style="auto" />
      <Tabs
        initialRouteName="index"
        screenOptions={{
          freezeOnBlur: true,
          headerShown: false,
        }}
        tabBar={() => <TabBar />}
      />
    </SafeAreaView>
  );
}
