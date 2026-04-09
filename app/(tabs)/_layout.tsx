import { Tabs } from 'expo-router';
import { colors } from '../../src/constants/theme';
import { useTranslation } from '../../src/i18n';

export default function TabLayout() {
  const t = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 56,
          paddingBottom: 6,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontWeight: '700', letterSpacing: 1, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabWorkout }} />
      <Tabs.Screen name="history" options={{ title: t.tabHistory }} />
      <Tabs.Screen name="templates" options={{ title: t.tabTemplates }} />
    </Tabs>
  );
}
