import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import { joinClass } from "../../lib/api";
import { Button, Card, Field, colors, styles } from "../../components/ui";

/** A student joins a class with the code from the administrator. */
export default function JoinClassScreen() {
  const { addClass } = useStore();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const join = async () => {
    if (code.trim().length < 4 || !name.trim()) return setError("Въведете кода и вашето име.");
    setLoading(true);
    setError(null);
    try {
      const res = await joinClass(code.trim(), name.trim());
      addClass({ groupId: res.groupId, name: res.group.name, memberToken: res.memberToken });
      router.replace({ pathname: "/class/likes", params: { id: res.groupId, first: "1" } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Неуспешно влизане.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Field
          label="Код на класа"
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="напр. K7M2QX"
        />
        <Field label="Вашето име" value={name} onChangeText={setName} placeholder="име и инициал на фамилията" />
      </Card>
      {error && <Text style={{ color: colors.warning, marginBottom: 8 }}>{error}</Text>}
      <Button title="Влез" onPress={join} loading={loading} />
    </ScrollView>
  );
}
