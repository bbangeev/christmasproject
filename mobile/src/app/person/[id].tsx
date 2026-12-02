import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useStore } from "../../lib/store";
import { getSuggestions } from "../../lib/api";
import { NEXT_STATUS, formatEur, isPersonOverBudget, personPlanned, personSpent } from "../../lib/budget";
import { REFINE_OPTIONS, STATUS_LABEL } from "../../lib/strings";
import type { Suggestion } from "../../lib/types";
import { SuggestionCard } from "../../components/SuggestionCard";
import { Button, Card, Chip, SectionTitle, colors, styles } from "../../components/ui";

export default function PersonScreen() {
  const { id, suggest } = useLocalSearchParams<{ id: string; suggest?: string }>();
  const { data, updatePerson, addGift, updateGift, removeGift, removePerson } = useStore();
  const person = data.people.find((p) => p.id === id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const autoStarted = useRef(false);

  const loadSuggestions = async (refine?: string) => {
    if (!person) return;
    setLoading(true);
    setError(null);
    try {
      const avoid = refine ? person.suggestions?.map((s) => s.title) : undefined;
      const result = await getSuggestions(person, { refine, avoid });
      updatePerson(person.id, { profile: result.profile, suggestions: result.suggestions });
      setDemo(result.demo);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Неуспешно зареждане на идеи.");
    } finally {
      setLoading(false);
    }
  };

  // Coming from the "new person" form: fetch ideas straight away.
  useEffect(() => {
    if (suggest === "1" && person && !person.suggestions && !autoStarted.current) {
      autoStarted.current = true;
      loadSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggest, person?.id]);

  if (!person) {
    return (
      <View style={[styles.screen, styles.content]}>
        <Text style={styles.body}>Този човек не е намерен.</Text>
      </View>
    );
  }

  const isSaved = (s: Suggestion) => person.gifts.some((g) => g.title === s.title);
  const save = (s: Suggestion) =>
    addGift(person.id, {
      title: s.title,
      priceEur: s.estimatedPriceEur,
      status: "idea",
      reason: s.reason,
      storeType: s.storeType,
      searchQuery: s.searchQuery,
    });

  const confirmDelete = () =>
    Alert.alert("Изтриване", `Да изтрием ли ${person.name} и всичките му подаръци?`, [
      { text: "Отказ", style: "cancel" },
      {
        text: "Изтрий",
        style: "destructive",
        onPress: () => {
          removePerson(person.id);
          router.back();
        },
      },
    ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: person.name }} />

      <Card>
        <Text style={styles.body}>
          Похарчени: {formatEur(personSpent(person))}
          {person.budgetEur !== undefined ? ` от ${formatEur(person.budgetEur)}` : ""}
        </Text>
        <Text style={styles.small}>Планирани (с идеите): {formatEur(personPlanned(person))}</Text>
        {isPersonOverBudget(person) && <Text style={{ color: colors.warning, fontWeight: "600" }}>Над бюджета!</Text>}
      </Card>

      <SectionTitle>Списък с подаръци</SectionTitle>
      {person.gifts.length === 0 && <Text style={[styles.small, { marginBottom: 8 }]}>Запазете идеи отдолу.</Text>}
      {person.gifts.map((g) => (
        <Card key={g.id}>
          <View style={styles.row}>
            <Text style={[styles.title, { flex: 1 }]}>{g.title}</Text>
            <Text style={styles.body}>{formatEur(g.priceEur)}</Text>
          </View>
          <View style={[styles.row, { marginTop: 8 }]}>
            <Chip
              label={`${STATUS_LABEL[g.status]} → ${STATUS_LABEL[NEXT_STATUS[g.status]]}`}
              active={g.status !== "idea"}
              onPress={() => updateGift(person.id, g.id, { status: NEXT_STATUS[g.status] })}
            />
            <Pressable onPress={() => removeGift(person.id, g.id)}>
              <Text style={{ color: colors.warning }}>Махни</Text>
            </Pressable>
          </View>
        </Card>
      ))}

      {person.profile && (
        <>
          <SectionTitle>Профил</SectionTitle>
          <Card>
            <Text style={styles.body}>{person.profile.summary}</Text>
            {person.profile.traits.length > 0 && <Text style={styles.small}>Черти: {person.profile.traits.join(", ")}</Text>}
            {person.profile.interests.length > 0 && <Text style={styles.small}>Интереси: {person.profile.interests.join(", ")}</Text>}
            {person.profile.dislikes.length > 0 && <Text style={styles.small}>Не харесва: {person.profile.dislikes.join(", ")}</Text>}
            <Text style={styles.small}>Стил на подаръка: {person.profile.giftStyle}</Text>
          </Card>
        </>
      )}

      <SectionTitle>Идеи за подаръци</SectionTitle>
      {demo && (
        <Text style={[styles.small, { color: colors.warning, marginBottom: 8 }]}>
          Демо режим: добавете API ключ в server/.env за истински предложения.
        </Text>
      )}
      {error && <Text style={{ color: colors.warning, marginBottom: 8 }}>{error}</Text>}
      {!person.suggestions && <Button title="Покажи идеи" onPress={() => loadSuggestions()} loading={loading} />}
      {person.suggestions?.map((s) => (
        <SuggestionCard key={s.title} suggestion={s} saved={isSaved(s)} onSave={() => save(s)} />
      ))}
      {person.suggestions && (
        <>
          <Text style={[styles.label, { marginTop: 4 }]}>Искате други идеи?</Text>
          <View style={styles.wrap}>
            {REFINE_OPTIONS.map((o) => (
              <Chip key={o.label} label={o.label} onPress={() => !loading && loadSuggestions(o.value)} />
            ))}
          </View>
          <Button title="Нови идеи" variant="secondary" onPress={() => loadSuggestions("Suggest different ideas.")} loading={loading} />
        </>
      )}

      <View style={{ marginTop: 24 }}>
        <Button title="Изтрий човека" variant="danger" onPress={confirmDelete} />
      </View>
    </ScrollView>
  );
}
