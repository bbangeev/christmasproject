import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StoreProvider, useStore } from "../lib/store";
import { useFonts } from "expo-font";
import { Commissioner_600SemiBold } from "@expo-google-fonts/commissioner/600SemiBold";
import { Commissioner_800ExtraBold } from "@expo-google-fonts/commissioner/800ExtraBold";
import { colors, fonts } from "../components/ui";
import { HeaderBackground } from "../components/Festive";
import { Snowfall } from "../components/Snowfall";

/** Falling snow over every screen, unless it was turned off in Settings. */
function Snow() {
  const { data, loaded } = useStore();
  if (!loaded || data.snowOff) return null;
  return <Snowfall />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Commissioner_600SemiBold, Commissioner_800ExtraBold });
  // Wait a moment for the fonts so text does not jump; if they fail, the system font is used.
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.snow }} />;

  return (
    <StoreProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: colors.snow }}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.red },
            headerBackground: () => <HeaderBackground />,
            headerTintColor: "#fff",
            headerTitleStyle: { fontFamily: fonts.heading, fontSize: 19 },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.snow },
          }}
        >
          <Stack.Screen name="index" options={{ title: "Коледни подаръци" }} />
          <Stack.Screen name="person/new" options={{ title: "Нов човек или група" }} />
          <Stack.Screen name="person/[id]" options={{ title: "Подаръци" }} />
          <Stack.Screen name="settings" options={{ title: "Настройки" }} />
          <Stack.Screen name="class/index" options={{ title: "Таен Дядо Коледа" }} />
          <Stack.Screen name="class/new" options={{ title: "Нов клас" }} />
          <Stack.Screen name="class/join" options={{ title: "Влез с код" }} />
          <Stack.Screen name="class/[id]" options={{ title: "Клас" }} />
          <Stack.Screen name="class/likes" options={{ title: "Какво харесвам" }} />
        </Stack>
        <Snow />
      </View>
    </StoreProvider>
  );
}
