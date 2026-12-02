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
      </Stack>
    </StoreProvider>
  );
}
