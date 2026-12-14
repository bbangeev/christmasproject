import { useEffect, useState } from "react";
import { ScrollView, Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../../lib/store";
import { getClass, saveLikes } from "../../lib/api";
import { Button, Card, EmptyState, ErrorBox, Field, Loading, styles } from "../../components/ui";

const toNumber = (s: string) => {
  const n = Number(s);
  return s.trim() === "" || !Number.isInteger(n) ? undefined : n;
};

/** My "what I like" card. Only the classmate who draws me sees it. */
export default function LikesScreen() {
  const { id, first } = useLocalSearchParams<{ id: string; first?: string }>();
  const { data } = useStore();
  const membership = data.classes?.find((c) => c.groupId === id);
  const [age, setAge] = useState("");
  const [hobbies, setHobbies] = useState("");
  const [wishes, setWishes] = useState("");
  const [dislikes, setDislikes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingCard, setLoadingCard] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!membership) return setLoadingCard(false);
    getClass(membership)
      .then((view) => {
        const likes = view.me?.likes;
        if (!likes) return;
        setAge(likes.age !== undefined ? String(likes.age) : "");
        setHobbies(likes.hobbies ?? "");
        setWishes(likes.wishes ?? "");
        setDislikes(likes.dislikes ?? "");
      })
      .catch(() => {})
      .finally(() => setLoadingCard(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [membership?.groupId]);

  const goToClass = () => router.replace({ pathname: "/class/[id]", params: { id } });

  if (!membership?.memberToken) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <EmptyState icon="mail-outline" title="Само участниците попълват картичка" text="Вие организирате класа, без да участвате в тегленето.">
          <Button title="Назад" onPress={() => router.back()} />
        </EmptyState>
      </ScrollView>
    );
  }

  if (loadingCard) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Loading message="Зареждаме вашата картичка…" />
      </ScrollView>
    );
  }

  const save = async () => {
    setLoading(true);
    setError(null);
    try {
      await saveLikes(membership, {
        age: toNumber(age),
        hobbies: hobbies.trim() || undefined,
        wishes: wishes.trim() || undefined,
        dislikes: dislikes.trim() || undefined,
      });
      goToClass();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Неуспешно запазване.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Text style={styles.body}>
          Тази картичка вижда само съученикът, който ви изтегли. Приложението я използва, за да му предложи подходящ
          подарък.
        </Text>
      </Card>
      <Card>
        <Field label="Възраст" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="напр. 16" />
        <Field label="Какво обичам / хобита" value={hobbies} onChangeText={setHobbies} placeholder="футбол, аниме, рисуване…" multiline />
        <Field label="Какво бих искал(а) да получа" value={wishes} onChangeText={setWishes} placeholder="нещо малко за бюрото, сладко…" multiline />
        <Field label="Какво НЕ искам" value={dislikes} onChangeText={setDislikes} placeholder="парфюми, шоколад (алергия)…" multiline />
      </Card>
      {error && <ErrorBox message={error} />}
      <Button title="Запази картичката" onPress={save} loading={loading} />
      {first === "1" && <Button title="По-късно" variant="secondary" onPress={goToClass} />}
    </ScrollView>
  );
}
