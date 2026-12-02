import { useState } from "react";
import { Alert, ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { useStore } from "../lib/store";
import { Button, Card, Field, styles } from "../components/ui";

export default function SettingsScreen() {
  const { data, setTotalBudget, resetAll } = useStore();
  const [budget, setBudget] = useState(data.totalBudgetEur?.toString() ?? "");

  const save = () => {
    const n = Number(budget.replace(",", "."));
    setTotalBudget(budget.trim() === "" || !Number.isFinite(n) ? undefined : n);
    router.back();
  };

  const confirmReset = () =>
    Alert.alert("Изтриване на всичко", "Всички хора и подаръци ще бъдат изтрити.", [
      { text: "Отказ", style: "cancel" },
      { text: "Изтрий", style: "destructive", onPress: resetAll },
    ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Field label="Общ бюджет за Коледа (€)" value={budget} onChangeText={setBudget} keyboardType="decimal-pad" placeholder="напр. 300" />
        <Button title="Запази" onPress={save} />
      </Card>
      <Card>
        <Text style={[styles.small, { marginBottom: 8 }]}>Данните се пазят само на това устройство.</Text>
        <Button title="Изтрий всички данни" variant="danger" onPress={confirmReset} />
      </Card>
    </ScrollView>
  );
}
