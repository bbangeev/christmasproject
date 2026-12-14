import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { useStore } from "../lib/store";
import { christmasCountdown } from "../lib/countdown";
import { formatEur, headcount, isPersonOverBudget, personBudget, personSpent, summarize } from "../lib/budget";
import { Embroidery } from "../components/Festive";
import { Button, Card, Chip, EmptyState, Icon, Loading, SectionTitle, colors, fonts, styles } from "../components/ui";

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
        <Embroidery count={8} size={3} accent={colors.gold} />
        <View style={hero.inner}>
          <Text style={hero.label}>{countdown.isChristmas ? "Днес е Бъдни вечер" : "До Бъдни вечер остават"}</Text>
          {countdown.isChristmas ? (
            <Text style={hero.merry}>Весела Коледа!</Text>
          ) : (
            <View style={hero.countRow}>
              <Text style={hero.days}>{countdown.days}</Text>
              <View style={{ marginLeft: 10, paddingBottom: 12 }}>
                <Text style={hero.unit}>{countdown.days === 1 ? "ден" : "дни"}</Text>
                <Text style={hero.rest}>
                  {countdown.hours} ч {countdown.minutes} мин
                </Text>
              </View>
            </View>
          )}
        </View>
        <Embroidery count={8} size={3} accent={colors.gold} />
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

      <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.red }}>
        <Pressable onPress={() => router.push("/class")} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <View style={styles.row}>
            <Text style={styles.title}>Таен Дядо Коледа в класа</Text>
            <Icon name="chevron-forward" color={colors.muted} />
          </View>
          <Text style={[styles.small, { marginTop: 4 }]}>
            {data.classes?.length
              ? `Вашите класове: ${data.classes.map((c) => c.name).join(", ")}`
              : "Учителят създава клас и дава код. Всеки влиза с кода, тегли име и подарява тайно до лимита."}
          </Text>
        </Pressable>
        <View style={[styles.wrap, { marginTop: 12, marginBottom: -8 }]}>
          <Chip label="Създай клас и вземи код" onPress={() => router.push("/class/new")} />
          <Chip label="Влез с код" onPress={() => router.push("/class/join")} />
        </View>
      </Card>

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
  box: { backgroundColor: "#fff", paddingVertical: 12, paddingHorizontal: 14, marginBottom: 12, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  inner: { paddingVertical: 14, paddingHorizontal: 4 },
  label: { color: colors.muted, fontSize: 15, fontFamily: fonts.strong },
  countRow: { flexDirection: "row", alignItems: "flex-end" },
  days: { color: colors.pine, fontSize: 84, lineHeight: 92, fontFamily: fonts.heading, letterSpacing: -3 },
  unit: { color: colors.pine, fontSize: 24, fontFamily: fonts.heading },
  rest: { color: colors.muted, fontSize: 15, marginTop: 2 },
  merry: { color: colors.red, fontSize: 40, fontFamily: fonts.heading, marginTop: 6 },
});
