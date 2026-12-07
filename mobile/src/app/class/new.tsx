import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import { createClass } from "../../lib/api";
import { Button, Card, Chip, Field, styles, colors } from "../../components/ui";

const toNumber = (s: string) => {
  const n = Number(s.replace(",", "."));
  return s.trim() === "" || !Number.isFinite(n) ? undefined : n;
};

/** The administrator creates a class group and sets the price limit. */
export default function NewClassScreen() {
  const { addClass } = useStore();
  const [name, setName] = useState("");
  const [limit, setLimit] = useState("20");
  const [exchangeDate, setExchangeDate] = useState("");
  const [adminName, setAdminName] = useState("");
  const [takesPart, setTakesPart] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    const priceLimitEur = toNumber(limit);
    if (!name.trim()) return setError("Въведете име на класа.");
    if (priceLimitEur === undefined || priceLimitEur < 5) return setError("Лимитът трябва да е поне 5 €.");
    if (takesPart && !adminName.trim()) return setError("Въведете вашето име или махнете отметката „Участвам“.");
    setLoading(true);
    setError(null);
    try {
      const res = await createClass({
        name: name.trim(),
        priceLimitEur,
        exchangeDate: exchangeDate.trim() || undefined,
        adminName: takesPart ? adminName.trim() : undefined,
      });
      addClass({ groupId: res.groupId, name: res.group.name, adminToken: res.adminToken, memberToken: res.memberToken });
      router.replace({ pathname: "/class/[id]", params: { id: res.groupId } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Неуспешно създаване.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Field label="Име на класа *" value={name} onChangeText={setName} placeholder="напр. 10 Б клас" />
        <Field label="Лимит на подаръка (€) *" value={limit} onChangeText={setLimit} keyboardType="decimal-pad" placeholder="напр. 20" />
        <Field label="Ден на размяната" value={exchangeDate} onChangeText={setExchangeDate} placeholder="напр. 19 декември" />
      </Card>
      <Card>
        <Chip label={takesPart ? "✓ Участвам и аз в тегленето" : "Не участвам (само организирам)"} active={takesPart} onPress={() => setTakesPart(!takesPart)} />
        {takesPart && <Field label="Вашето име *" value={adminName} onChangeText={setAdminName} placeholder="както ви знаят в класа" />}
      </Card>
      {error && <Text style={{ color: colors.warning, marginBottom: 8 }}>{error}</Text>}
      <Button title="Създай клас" onPress={create} loading={loading} />
    </ScrollView>
  );
}
