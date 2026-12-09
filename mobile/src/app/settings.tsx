import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../lib/store";
import { apiBaseUrl, getHealth } from "../lib/api";
import { confirm } from "../lib/confirm";
import { parseNumber } from "../lib/number";
import { Button, Card, ErrorBox, Field, SectionTitle, colors, styles } from "../components/ui";

type ServerStatus = { state: "checking" } | { state: "ok"; demo: boolean } | { state: "error"; message: string };

export default function SettingsScreen() {
  const { data, setTotalBudget, setSnow, resetAll } = useStore();
  const [budget, setBudget] = useState(data.totalBudgetEur?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [server, setServer] = useState<ServerStatus>({ state: "checking" });

  const checkServer = () => {
    setServer({ state: "checking" });
    getHealth()
      .then((h) => setServer({ state: "ok", demo: h.demo }))
      .catch((e) => setServer({ state: "error", message: e instanceof Error ? e.message : "Няма връзка." }));
  };
  useEffect(checkServer, []);

  const save = () => {
    const n = parseNumber(budget);
    if (budget.trim() && (n === undefined || n <= 0)) return setError("Бюджетът трябва да е положително число.");
    setTotalBudget(n);
    router.back();
  };

  const confirmReset = () =>
    confirm("Изтриване на всичко", "Всички хора, подаръци и класове ще бъдат изтрити от този телефон.", "Изтрий", () => {
      resetAll();
      router.back();
    });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Field
          label="Общ бюджет за Коледа (€)"
          value={budget}
          onChangeText={(t) => {
            setBudget(t);
            setError(null);
          }}
          keyboardType="decimal-pad"
          placeholder="напр. 300 (празно = без бюджет)"
        />
        {error && <ErrorBox message={error} />}
        <Button title="Запази" onPress={save} />
      </Card>

      <Card>
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={styles.title}>❄️ Падащ сняг</Text>
            <Text style={styles.small}>Сняг на всички екрани.</Text>
          </View>
          <Switch
            value={!data.snowOff}
            onValueChange={setSnow}
            trackColor={{ true: colors.green, false: colors.border }}
            thumbColor="#fff"
            accessibilityLabel="Падащ сняг"
          />
        </View>
      </Card>

      <SectionTitle>Връзка със сървъра</SectionTitle>
      <Card>
        <Text style={styles.small} selectable>
          Адрес: {apiBaseUrl()}
        </Text>
        <View style={{ marginVertical: 8 }}>
          {server.state === "checking" && <ActivityIndicator color={colors.red} />}
          {server.state === "ok" && (
            <Text style={[styles.body, { color: colors.green, fontWeight: "600" }]}>
              ✓ Свързано{server.demo ? " · демо режим (няма API ключ)" : " · истински AI идеи"}
            </Text>
          )}
          {server.state === "error" && <ErrorBox message={server.message} />}
        </View>
        <Button title="Провери отново" variant="secondary" onPress={checkServer} disabled={server.state === "checking"} />
      </Card>

      <Card>
        <Text style={[styles.small, { marginBottom: 8 }]}>Данните се пазят само на това устройство.</Text>
        <Button title="Изтрий всички данни" variant="danger" onPress={confirmReset} />
      </Card>
    </ScrollView>
  );
}
