import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import type { Personality } from "../../lib/types";
import { PERSONALITY_SLIDERS } from "../../lib/strings";
import { parseNumber } from "../../lib/number";
import { Button, Card, Chip, ErrorBox, Field, Scale, SectionTitle, colors, fonts, styles } from "../../components/ui";
import { VoiceButton } from "../../components/VoiceButton";

/**
 * Describe a person: a quick questionnaire, free text, or both.
 * It can also be a group (e.g. a class of 26 with 20 € each) that gets one kind of gift.
 */
export default function NewPersonScreen() {
  const { addPerson } = useStore();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [relationship, setRelationship] = useState("");
  const [budget, setBudget] = useState("");
  const [hobbies, setHobbies] = useState("");
  const [alreadyHas, setAlreadyHas] = useState("");
  const [description, setDescription] = useState("");
  const [personality, setPersonality] = useState<Personality>({});
  const [isGroup, setIsGroup] = useState(false);
  const [groupSize, setGroupSize] = useState("");
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!name.trim()) return setError("Въведете поне име.");
    const ageNum = parseNumber(age);
    if (age.trim() && (ageNum === undefined || ageNum < 0 || ageNum > 120)) return setError("Възрастта трябва да е число между 0 и 120.");
    const budgetNum = parseNumber(budget);
    if (budget.trim() && (budgetNum === undefined || budgetNum <= 0)) return setError("Бюджетът трябва да е положително число.");
    const sizeNum = parseNumber(groupSize);
    if (isGroup && (sizeNum === undefined || !Number.isInteger(sizeNum) || sizeNum < 2 || sizeNum > 500)) {
      return setError("Въведете колко души има в групата (поне 2).");
    }
    setError(null);
    const person = addPerson({
      name: name.trim(),
      age: ageNum,
      relationship: relationship.trim() || undefined,
      budgetEur: budgetNum,
      groupSize: isGroup ? sizeNum : undefined,
      hobbies: hobbies.trim() || undefined,
      alreadyHas: alreadyHas.trim() || undefined,
      description: description.trim() || undefined,
      personality,
    });
    router.replace({ pathname: "/person/[id]", params: { id: person.id, suggest: "1" } });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <View style={[styles.row, { justifyContent: "flex-start", marginBottom: 12, gap: 8 }]}>
          <Chip label="Един човек" active={!isGroup} onPress={() => setIsGroup(false)} />
          <Chip label="Група (напр. клас)" active={isGroup} onPress={() => setIsGroup(true)} />
        </View>
        <Field
          label={isGroup ? "Име на групата *" : "Име *"}
          value={name}
          onChangeText={(t) => { setName(t); setError(null); }}
          placeholder={isGroup ? "напр. 11Б клас" : "напр. Татко"}
        />
        {isGroup && (
          <Field label="Колко души? *" value={groupSize} onChangeText={setGroupSize} keyboardType="number-pad" placeholder="напр. 26" />
        )}
        <Field label={isGroup ? "Възраст (горе-долу)" : "Възраст"} value={age} onChangeText={setAge} keyboardType="number-pad" placeholder={isGroup ? "напр. 17" : "напр. 62"} />
        <Field label="Кой ви е?" value={relationship} onChangeText={setRelationship} placeholder={isGroup ? "моят клас, колегите…" : "баща, приятелка, колега…"} />
        <Field
          label={isGroup ? "Бюджет на човек (€)" : "Бюджет за този човек (€)"}
          value={budget}
          onChangeText={setBudget}
          keyboardType="decimal-pad"
          placeholder="напр. 20"
        />
        {isGroup && (
          <Text style={[styles.small, { marginBottom: 8 }]}>
            Искате всеки ученик да тегли име и да подарява тайно?{" "}
            <Text style={{ color: colors.red, fontFamily: fonts.strong }} onPress={() => router.push("/class/new")}>
              Създайте клас за Таен Дядо Коледа
            </Text>{" "}
            и дайте кода на класа.
          </Text>
        )}
        {isGroup && (
          <Text style={styles.small}>
            Всеки в групата получава еднакъв подарък в рамките на този бюджет.
            {parseNumber(groupSize) && parseNumber(budget) ? ` Общо: до ${Math.round(parseNumber(groupSize)! * parseNumber(budget)! * 100) / 100} €.` : ""}
          </Text>
        )}
      </Card>

      <SectionTitle>Характер</SectionTitle>
      <Card>
        {PERSONALITY_SLIDERS.map((s) => (
          <Scale
            key={s.key}
            left={s.left}
            right={s.right}
            value={personality[s.key]}
            onChange={(v) => setPersonality((p) => ({ ...p, [s.key]: v }))}
          />
        ))}
      </Card>

      <SectionTitle>Интереси</SectionTitle>
      <Card>
        <Field label="Хобита и интереси" value={hobbies} onChangeText={setHobbies} placeholder="риболов, стари филми, готвене…" />
        <Field label="Какво вече има / не харесва" value={alreadyHas} onChangeText={setAlreadyHas} placeholder="има всички книги на…, мрази дрънкулки" />
      </Card>

      <SectionTitle>Или го опишете със свои думи</SectionTitle>
      <Card>
        <VoiceButton value={description} onChange={setDescription} />
        <Field
          label="Описание"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Татко е на 62, обича риболова и старите български филми, не обича излишни вещи…"
        />
        <Text style={styles.small}>
          Описанието се изпраща само за генериране на идеи и не се пази на сървъра. Всичко останало стои на телефона.
        </Text>
      </Card>

      {error && <ErrorBox message={error} />}
      <Button title="Запази и покажи идеи" onPress={save} />
    </ScrollView>
  );
}
