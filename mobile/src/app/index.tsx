import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { useStore } from "../lib/store";
import { christmasCountdown } from "../lib/countdown";
import { formatEur, headcount, isPersonOverBudget, personBudget, personSpent, summarize } from "../lib/budget";
import { Garland, Snowdrift } from "../components/Festive";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Button, Card, EmptyState, Icon, Loading, SectionTitle, colors, styles } from "../components/ui";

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
      <View style={hero.box}>
        <Garland count={12} style={{ marginHorizontal: -8, marginTop: -6, marginBottom: 6 }} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={hero.label}>До Бъдни вечер остават</Text>
            <Text style={hero.count}>
              {countdown.isChristmas
                ? "Весела Коледа!"
                : `${countdown.days} дни ${countdown.hours} ч ${countdown.minutes} мин`}
            </Text>
          </View>
          <MaterialCommunityIcons name="pine-tree" size={64} color="#F6E7B0" style={hero.tree} accessibilityElementsHidden />
        </View>
        <Text style={hero.wish}>Намерете подарък, който ще стопли сърцето</Text>
        <Snowdrift />
      </View>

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
        <Card style={{ borderColor: colors.gold, borderWidth: 2, backgroundColor: colors.goldBg }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="gift-outline" size={20} color={colors.red} style={{ marginRight: 8 }} />
            <Text style={styles.title}>Таен Дядо Коледа в класа</Text>
          </View>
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
          icon="gift-outline"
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
                {p.budgetEur !== undefined ? ` / ${formatEur(personBudget(p)!)}` : ""}
              </Text>
            </View>
            <Text style={styles.small}>
              {[
                headcount(p) > 1 ? `група от ${headcount(p)} души${p.budgetEur !== undefined ? `, по ${formatEur(p.budgetEur)}` : ""}` : undefined,
                p.relationship,
                p.age !== undefined ? `${p.age} г.` : undefined,
              ]
                .filter(Boolean)
                .join(" · ") || "—"}
              {"  ·  "}
              {giftCount(p.gifts.length)}
            </Text>
          </Card>
        </Pressable>
      ))}
      <Button title="Добави човек или група" icon="person-add-outline" onPress={() => router.push("/person/new")} />
    </ScrollView>
  );
}

const hero = StyleSheet.create({
  box: {
    backgroundColor: colors.pine,
    borderRadius: 18,
    padding: 16,
    paddingBottom: 34,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: colors.gold,
  },
  label: { color: "#F6E7B0", fontSize: 15, fontWeight: "600" },
  count: { color: "#fff", fontSize: 26, fontWeight: "800", marginTop: 4 },
  tree: { marginLeft: 8 },
  wish: { color: "#E3F1E7", fontSize: 14, marginTop: 8 },
});
