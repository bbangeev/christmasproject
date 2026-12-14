import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useStore } from "../../lib/store";
import { classAction, getClass, getClassSuggestions, removeClassMember, updateClass } from "../../lib/api";
import { confirm } from "../../lib/confirm";
import { formatEur } from "../../lib/budget";
import { REFINE_OPTIONS } from "../../lib/strings";
import type { ClassView, Likes, Suggestion } from "../../lib/types";
import { SuggestionCard } from "../../components/SuggestionCard";
import { parseNumber } from "../../lib/number";
import { Button, Card, Chip, DEMO_NOTICE, EmptyState, ErrorBox, Field, Loading, Notice, SectionTitle, Thinking, colors, fonts, styles, Icon } from "../../components/ui";

const MIN_MEMBERS = 3;

function LikesText({ likes }: { likes?: Likes }) {
  if (!likes || !(likes.hobbies || likes.wishes || likes.dislikes || likes.age)) {
    return <Text style={styles.small}>Още не е попълнил(а) картичка. Идеите ще са по-общи.</Text>;
  }
  return (
    <View>
      {likes.age !== undefined && <Text style={styles.body}>Възраст: {likes.age}</Text>}
      {likes.hobbies && <Text style={styles.body}>Обича: {likes.hobbies}</Text>}
      {likes.wishes && <Text style={styles.body}>Иска: {likes.wishes}</Text>}
      {likes.dislikes && <Text style={styles.body}>Не иска: {likes.dislikes}</Text>}
    </View>
  );
}

/** One class draw: members, admin controls, my match, gift ideas and the reveal. */
export default function ClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, removeClass, addPerson, addGift } = useStore();
  const membership = data.classes?.find((c) => c.groupId === id);
  const [view, setView] = useState<ClassView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [ideasError, setIdeasError] = useState<string | null>(null);
  const [lastRefine, setLastRefine] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState("");
  const [ideas, setIdeas] = useState<Suggestion[] | null>(null);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [demo, setDemo] = useState(false);

  const refresh = useCallback(async () => {
    if (!membership) return;
    try {
      setView(await getClass(membership));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Неуспешно зареждане.");
    }
  }, [membership]);

  // Reload when the screen opens, then every few seconds while waiting for the draw or the reveal.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  useEffect(() => {
    if (view?.revealed) return;
    const timer = setInterval(refresh, 8000);
    return () => clearInterval(timer);
  }, [refresh, view?.revealed]);

  useEffect(() => {
    if (view) setLimit(String(view.priceLimitEur));
  }, [view?.priceLimitEur]);

  if (!membership) {
    return (
      <View style={[styles.screen, styles.content]}>
        <EmptyState icon="help-circle-outline" title="Този клас не е на този телефон" text="Влезте отново с кода от администратора.">
          <Button title="Влез с код" onPress={() => router.replace("/class/join")} />
        </EmptyState>
      </View>
    );
  }

  const run = async (fn: () => Promise<ClassView>) => {
    setBusy(true);
    setActionError(null);
    try {
      setView(await fn());
      setError(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Грешка.");
    } finally {
      setBusy(false);
    }
  };

  const loadIdeas = async (refine?: string) => {
    setIdeasLoading(true);
    setIdeasError(null);
    setLastRefine(refine);
    try {
      const res = await getClassSuggestions(membership, { refine, avoid: refine ? ideas?.map((s) => s.title) : undefined });
      setIdeas(res.suggestions);
      setDemo(res.demo);
    } catch (e) {
      setIdeasError(e instanceof Error ? e.message : "Неуспешно зареждане на идеи.");
    } finally {
      setIdeasLoading(false);
    }
  };

  // Saved ideas go to the normal gift list, so budget and statuses work as for everyone else.
  const recipientPerson = () =>
    view?.myRecipient ? data.people.find((p) => p.classGroupId === id && p.name === view.myRecipient!.name) : undefined;
  const isSaved = (s: Suggestion) => Boolean(recipientPerson()?.gifts.some((g) => g.title === s.title));
  const save = (s: Suggestion) => {
    if (!view?.myRecipient) return;
    const person =
      recipientPerson() ??
      addPerson({
        name: view.myRecipient.name,
        age: view.myRecipient.likes?.age,
        relationship: `Таен Дядо Коледа · ${view.name}`,
        budgetEur: view.priceLimitEur,
        hobbies: view.myRecipient.likes?.hobbies,
        alreadyHas: view.myRecipient.likes?.dislikes,
        description: view.myRecipient.likes?.wishes,
        classGroupId: id,
      });
    addGift(person.id, {
      title: s.title,
      priceEur: s.estimatedPriceEur,
      status: "idea",
      reason: s.reason,
      storeType: s.storeType,
      searchQuery: s.searchQuery,
    });
  };

  const leave = () =>
    confirm("Махни класа", "Класът ще изчезне само от този телефон.", "Махни", () => {
      removeClass(membership.groupId);
      router.back();
    });

  const isAdmin = Boolean(membership.adminToken);
  const enoughMembers = (view?.members.length ?? 0) >= MIN_MEMBERS;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: view?.name ?? membership.name }} />
      {error && <ErrorBox message={error} onRetry={refresh} />}
      {!view && !error && <Loading message="Зареждаме класа…" />}

      {view && (
        <>
          <Card style={{ backgroundColor: colors.green, borderColor: colors.green }}>
            {!view.drawn ? (
              <>
                <Text style={{ color: "#fff" }}>Код за влизане. Дайте го на всеки от класа.</Text>
                <Text selectable style={{ color: "#fff", fontSize: 40, fontFamily: fonts.heading, letterSpacing: 6 }}>
                  {view.code}
                </Text>
                <Pressable
                  onPress={() =>
                    Share.share({
                      message: `Влез в „${view.name}“ (Таен Дядо Коледа) в приложението „Коледни подаръци“: Таен Дядо Коледа → Влез с код → ${view.code}. Лимит: до ${formatEur(view.priceLimitEur)}.`,
                    }).catch(() => {})
                  }
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    alignSelf: "flex-start",
                    marginTop: 8,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 4,
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.7)",
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <Icon name="share-social-outline" color="#fff" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#fff", fontFamily: fonts.strong }}>Сподели кода</Text>
                </Pressable>
              </>
            ) : (
              <Text style={{ color: "#fff", fontSize: 22, fontFamily: fonts.heading }}>
                {view.revealed ? "Разкриване!" : "Тегленето е направено"}
              </Text>
            )}
            <Text style={{ color: "#fff", marginTop: 4 }}>
              Лимит: до {formatEur(view.priceLimitEur)}
              {view.exchangeDate ? ` · Размяна: ${view.exchangeDate}` : ""}
            </Text>
          </Card>

          {view.revealed && (
            <>
              {view.myGiver && (
                <Card style={{ borderColor: colors.gold, borderWidth: 2 }}>
                  <Text style={styles.small}>Твоят таен Дядо Коледа беше</Text>
                  <Text style={{ fontSize: 26, fontWeight: "800", color: colors.green }}>{view.myGiver.name}</Text>
                </Card>
              )}
              <SectionTitle>Кой на кого подари</SectionTitle>
              <Card>
                {view.pairs?.map((p) => (
                  <Text key={p.giver} style={styles.body}>
                    {p.giver} → {p.recipient}
                  </Text>
                ))}
              </Card>
            </>
          )}

          {view.myRecipient && (
            <>
              <Card style={{ borderColor: colors.red, borderWidth: 2 }}>
                <Text style={styles.small}>Ти подаряваш на</Text>
                <Text style={{ fontSize: 28, fontWeight: "800", color: colors.red, marginBottom: 6 }}>
                  {view.myRecipient.name}
                </Text>
                <LikesText likes={view.myRecipient.likes} />
                {!view.revealed && (
                  <Text style={[styles.small, { marginTop: 6 }]}>Пазете тайна до деня на размяната!</Text>
                )}
              </Card>

              <SectionTitle>Идеи до {formatEur(view.priceLimitEur)}</SectionTitle>
              {demo && <Notice>{DEMO_NOTICE}</Notice>}
              {ideasError && !ideasLoading && <ErrorBox message={ideasError} onRetry={() => loadIdeas(lastRefine)} />}
              {ideasLoading && <Thinking />}
              {!ideas && !ideasLoading && !ideasError && <Button title="Покажи идеи за подарък" onPress={() => loadIdeas()} />}
              {ideas?.length === 0 && !ideasLoading && (
                <EmptyState icon="bulb-outline" title="Няма идеи в лимита" text="Опитайте „Нови идеи“." />
              )}
              {!ideasLoading && ideas?.map((s) => (
                <SuggestionCard key={s.title} suggestion={s} saved={isSaved(s)} onSave={() => save(s)} />
              ))}
              {ideas && (
                <>
                  <View style={styles.wrap}>
                    {REFINE_OPTIONS.map((o) => (
                      <Chip key={o.label} label={o.label} disabled={ideasLoading} onPress={() => loadIdeas(o.value)} />
                    ))}
                  </View>
                  <Button title="Нови идеи" variant="secondary" onPress={() => loadIdeas("Suggest different ideas.")} loading={ideasLoading} />
                </>
              )}
            </>
          )}

          {view.me && !view.drawn && (
            <Card>
              <Text style={styles.body}>
                Чакаме администратора да направи тегленето. Дотогава попълнете картичка какво харесвате, за да получите
                подходящ подарък.
              </Text>
            </Card>
          )}
          {view.me && !view.revealed && (
            <Button
              title={view.members.find((m) => m.id === view.me?.id)?.hasLikes ? "Промени моята картичка" : "Попълни „Какво харесвам“"}
              variant="secondary"
              onPress={() => router.push({ pathname: "/class/likes", params: { id } })}
            />
          )}

          <SectionTitle>Участници ({view.members.length})</SectionTitle>
          <Card>
            {view.members.length === 0 && (
              <Text style={styles.small}>Още няма участници. Напишете кода {view.code} на дъската.</Text>
            )}
            {view.members.map((m) => (
              <View key={m.id} style={[styles.row, { paddingVertical: 4 }]}>
                <Text style={styles.body}>
                  {m.name}
                  {m.id === view.me?.id ? " (вие)" : ""}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={styles.small}>{m.hasLikes ? "✓ картичка" : "без картичка"}</Text>
                  {isAdmin && !view.drawn && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Премахни ${m.name}`}
                      hitSlop={10}
                      onPress={() =>
                        confirm("Премахване", `Да премахнем ли ${m.name} от класа?`, "Премахни", () =>
                          run(() => removeClassMember(membership, m.id)),
                        )
                      }
                    >
                      <Text style={{ color: colors.warning, marginLeft: 12 }}>✕</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </Card>

          {isAdmin && (
            <>
              <SectionTitle>Администратор</SectionTitle>
              {actionError && <ErrorBox message={actionError} />}
              <Card>
                <Field label="Лимит на подаръка (€)" value={limit} onChangeText={setLimit} keyboardType="decimal-pad" />
                <Button
                  title="Запази лимита"
                  variant="secondary"
                  disabled={limit === String(view.priceLimitEur)}
                  loading={busy}
                  onPress={() => {
                    const value = parseNumber(limit);
                    if (value === undefined || value < 5) return setActionError("Лимитът трябва да е поне 5 €.");
                    run(() => updateClass(membership, { priceLimitEur: value }));
                  }}
                />
              </Card>
              {!view.drawn && (
                <>
                  {!enoughMembers && (
                    <Text style={[styles.small, { marginBottom: 6 }]}>Нужни са поне {MIN_MEMBERS} участници за теглене.</Text>
                  )}
                  <Button
                    title="Изтегли сега"
                    icon="shuffle"
                    disabled={!enoughMembers}
                    loading={busy}
                    onPress={() =>
                      confirm(
                        "Теглене",
                        "След тегленето никой нов не може да влезе. Всички ли са в класа?",
                        "Изтегли",
                        () => run(() => classAction(membership, "draw")),
                      )
                    }
                  />
                </>
              )}
              {view.drawn && !view.revealed && (
                <Button title="Разкрий кой на кого подарява" icon="eye-outline" loading={busy} onPress={() => run(() => classAction(membership, "reveal"))} />
              )}
              {view.drawn && (
                <Button
                  title="Започни тегленето отначало"
                  variant="danger"
                  onPress={() =>
                    confirm(
                      "Ново теглене",
                      "Сегашните двойки ще бъдат изтрити и ще можете да изтеглите отново.",
                      "Отначало",
                      () => run(() => classAction(membership, "reset")),
                    )
                  }
                />
              )}
            </>
          )}
        </>
      )}

      <View style={{ marginTop: 24 }}>
        <Button title="Махни класа от телефона" variant="danger" onPress={leave} />
      </View>
    </ScrollView>
  );
}
