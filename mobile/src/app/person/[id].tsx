import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useStore } from "../../lib/store";
import { getSuggestions } from "../../lib/api";
import { confirm } from "../../lib/confirm";
import { NEXT_STATUS, formatEur, headcount, isPersonOverBudget, personBudget, personPlanned, personSpent } from "../../lib/budget";
import { REFINE_OPTIONS, STATUS_LABEL } from "../../lib/strings";
import type { Suggestion } from "../../lib/types";
import { SuggestionCard } from "../../components/SuggestionCard";
import { Button, Card, Chip, DEMO_NOTICE, EmptyState, ErrorBox, Notice, SectionTitle, Thinking, colors, styles } from "../../components/ui";

export default function PersonScreen() {
  const { id, suggest } = useLocalSearchParams<{ id: string; suggest?: string }>();
  const { data, updatePerson, addGift, updateGift, removeGift, removePerson } = useStore();
  const person = data.people.find((p) => p.id === id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefine, setLastRefine] = useState<string | undefined>();
  const [demo, setDemo] = useState(false);
  const autoStarted = useRef(false);

  const loadSuggestions = async (refine?: string) => {
    if (!person) return;
    setLoading(true);
    setError(null);
    setLastRefine(refine);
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
        <EmptyState icon="help-circle-outline" title="Този човек не е намерен" text="Може да е бил изтрит.">
          <Button title="Назад" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
        </EmptyState>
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
    confirm("Изтриване", `Да изтрием ли ${person.name} и всички подаръци за него/нея?`, "Изтрий", () => {
      removePerson(person.id);
      router.back();
    });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: person.name }} />

      <Card>
        <Text style={styles.body}>
          Похарчени: {formatEur(personSpent(person))}
          {person.budgetEur !== undefined ? ` от ${formatEur(personBudget(person)!)}` : ""}
        </Text>
        {headcount(person) > 1 && (
          <Text style={styles.small}>
            Група от {headcount(person)} души{person.budgetEur !== undefined ? `, по ${formatEur(person.budgetEur)} на човек` : ""}. Цената на всеки подарък се брои за всички.
          </Text>
        )}
        <Text style={styles.small}>Планирани (с идеите): {formatEur(personPlanned(person))}</Text>
        {isPersonOverBudget(person) && <Text style={{ color: colors.warning, fontWeight: "600" }}>Над бюджета!</Text>}
      </Card>

      <SectionTitle>Списък с подаръци</SectionTitle>
      {person.gifts.length === 0 && (
        <EmptyState icon="list-outline" title="Списъкът е празен" text="Натиснете „Запази в списъка“ при идея, която ви харесва." />
      )}
      {person.gifts.map((g) => (
        <Card key={g.id}>
          <View style={styles.row}>
            <Text style={[styles.title, { flex: 1 }]}>{g.title}</Text>
            <Text style={styles.body}>
              {formatEur(g.priceEur)}
              {headcount(person) > 1 ? ` × ${headcount(person)}` : ""}
            </Text>
          </View>
          <View style={[styles.row, { marginTop: 8 }]}>
            <Chip
              label={`${STATUS_LABEL[g.status]} → ${STATUS_LABEL[NEXT_STATUS[g.status]]}`}
              active={g.status !== "idea"}
              onPress={() => updateGift(person.id, g.id, { status: NEXT_STATUS[g.status] })}
            />
            <Pressable
              onPress={() => confirm("Махни подаръка", `Да махнем ли „${g.title}“ от списъка?`, "Махни", () => removeGift(person.id, g.id))}
              accessibilityRole="button"
              hitSlop={8}
            >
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
      {demo && <Notice>{DEMO_NOTICE}</Notice>}
      {error && !loading && <ErrorBox message={error} onRetry={() => loadSuggestions(lastRefine)} />}
      {loading && <Thinking />}
      {!person.suggestions && !loading && !error && <Button title="Покажи идеи" onPress={() => loadSuggestions()} />}
      {person.suggestions?.length === 0 && !loading && (
        <EmptyState icon="bulb-outline" title="Няма идеи този път" text="Опитайте „Нови идеи“ или добавете повече за човека." />
      )}
      {!loading && person.suggestions?.map((s) => (
        <SuggestionCard key={s.title} suggestion={s} saved={isSaved(s)} onSave={() => save(s)} />
      ))}
      {person.suggestions && (
        <>
          <Text style={[styles.label, { marginTop: 4 }]}>Искате други идеи?</Text>
          <View style={styles.wrap}>
            {REFINE_OPTIONS.map((o) => (
              <Chip key={o.label} label={o.label} disabled={loading} onPress={() => loadSuggestions(o.value)} />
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
