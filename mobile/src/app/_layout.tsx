import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StoreProvider } from "../lib/store";
import { colors } from "../components/ui";

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.red },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: colors.snow },
        }}
      >
        <Stack.Screen name="index" options={{ title: "🎄 Коледни подаръци" }} />
        <Stack.Screen name="person/new" options={{ title: "Нов човек" }} />
        <Stack.Screen name="person/[id]" options={{ title: "Подаръци" }} />
        <Stack.Screen name="settings" options={{ title: "Настройки" }} />
        <Stack.Screen name="class/index" options={{ title: "Таен Дядо Коледа" }} />
        <Stack.Screen name="class/new" options={{ title: "Нов клас" }} />
        <Stack.Screen name="class/join" options={{ title: "Влез с код" }} />
        <Stack.Screen name="class/[id]" options={{ title: "Клас" }} />
        <Stack.Screen name="class/likes" options={{ title: "Какво харесвам" }} />
      </Stack>
    </StoreProvider>
  );
}
