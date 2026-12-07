import { Alert, Platform } from "react-native";

/** Yes/no question that also works in the browser, where Alert does nothing. */
export function confirm(title: string, message: string, okText: string, onOk: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: "Отказ", style: "cancel" },
    { text: okText, style: "destructive", onPress: onOk },
  ]);
}
