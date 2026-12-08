import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { useStore } from "../lib/store";
import { christmasCountdown } from "../lib/countdown";
import { formatEur, isPersonOverBudget, personSpent, summarize } from "../lib/budget";
import { Button, Card, EmptyState, Loading, SectionTitle, colors, styles } from "../components/ui";

const giftCount = (n: number) => (n === 0 ? "още няма подаръци" : n === 1 ? "1 подарък" : `${n} подаръка`);

export default function HomeScreen() {
  const { data, loaded } = useStore();
  const [countdown, setCountdown] = useState(christmasCountdown());
  const summary = summarize(data);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(christmasCountdown()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!loaded) return <View style={styles.screen}><Loading /></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={{ backgroundColor: colors.green, borderColor: colors.green }}>
        <Text style={{ color: "#fff", fontSize: 15 }}>До Бъдни вечер остават</Text>
        <Text style={{ color: "#fff", fontSize: 32, fontWeight: "800", marginTop: 4 }}>
          {countdown.isChristmas
            ? "Весела Коледа! 🎅"
            : `${countdown.days} дни ${countdown.hours} ч ${countdown.minutes} мин`}
        </Text>
      </Card>

      <Card>
        <View style={styles.row}>
          <Text style={styles.title}>Бюджет</Text>
          <Link href="/settings" style={{ color: colors.red, fontWeight: "600" }}>
            Промени
          </Link>
        </View>
        <Text style={[styles.body, { marginTop: 6 }]}>
          Похарчени: {formatEur(summary.spent)}
          {summary.budget !== undefined ? ` от ${formatEur(summary.budget)}` : ""}
        </Text>
        <Text style={styles.small}>Планирани (с идеите): {formatEur(summary.planned)}</Text>
        {summary.remaining !== undefined && (
          <Text style={[styles.body, { color: summary.overBudget ? colors.warning : colors.green, fontWeight: "600" }]}>
            {summary.overBudget ? `Над бюджета с ${formatEur(-summary.remaining)}` : `Остават ${formatEur(summary.remaining)}`}
          </Text>
        )}
        {summary.peopleWithoutGift > 0 && (
          <Text style={styles.small}>Още без купен подарък: {summary.peopleWithoutGift}</Text>
        )}
      </Card>

      <Pressable onPress={() => router.push("/class")} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
        <Card style={{ borderColor: colors.gold, borderWidth: 2 }}>
          <Text style={styles.title}>🎅 Таен Дядо Коледа в класа</Text>
          <Text style={styles.small}>
            {data.classes?.length
              ? `Вашите класове: ${data.classes.map((c) => c.name).join(", ")}`
              : "Всеки подарява на случайно изтеглен съученик, без той да знае. Създайте клас или влезте с код."}
          </Text>
        </Card>
      </Pressable>

      <SectionTitle>Хора</SectionTitle>
      {data.people.length === 0 && (
        <EmptyState
          emoji="🎁"
          title="Още няма никого в списъка"
          text="Добавете първия човек, на когото искате да подарите нещо. Опишете го и ще получите идеи за подаръци."
        />
      )}
      {data.people.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => router.push({ pathname: "/person/[id]", params: { id: p.id } })}
          accessibilityRole="button"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Card>
            <View style={styles.row}>
              <Text style={[styles.title, { flex: 1, marginRight: 8 }]} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={[styles.small, isPersonOverBudget(p) && { color: colors.warning }]}>
                {formatEur(personSpent(p))}
                {p.budgetEur !== undefined ? ` / ${formatEur(p.budgetEur)}` : ""}
              </Text>
            </View>
            <Text style={styles.small}>
              {[p.relationship, p.age !== undefined ? `${p.age} г.` : undefined].filter(Boolean).join(" · ") || "—"}
              {"  ·  "}
              {giftCount(p.gifts.length)}
            </Text>
          </Card>
        </Pressable>
      ))}
      <Button title="+ Добави човек" onPress={() => router.push("/person/new")} />
    </ScrollView>
  );
}
