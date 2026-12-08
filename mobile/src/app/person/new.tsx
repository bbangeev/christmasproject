import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import type { Personality } from "../../lib/types";
import { PERSONALITY_SLIDERS } from "../../lib/strings";
import { parseNumber } from "../../lib/number";
import { Button, Card, ErrorBox, Field, Scale, SectionTitle, styles } from "../../components/ui";

/** Describe a person: a quick questionnaire, free text, or both. */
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
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!name.trim()) return setError("Въведете поне име.");
    const ageNum = parseNumber(age);
    if (age.trim() && (ageNum === undefined || ageNum < 0 || ageNum > 120)) return setError("Възрастта трябва да е число между 0 и 120.");
    const budgetNum = parseNumber(budget);
    if (budget.trim() && (budgetNum === undefined || budgetNum <= 0)) return setError("Бюджетът трябва да е положително число.");
    setError(null);
    const person = addPerson({
      name: name.trim(),
      age: ageNum,
      relationship: relationship.trim() || undefined,
      budgetEur: budgetNum,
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
        <Field label="Име *" value={name} onChangeText={(t) => { setName(t); setError(null); }} placeholder="напр. Татко" />
        <Field label="Възраст" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="напр. 62" />
        <Field label="Кой ви е?" value={relationship} onChangeText={setRelationship} placeholder="баща, приятелка, колега…" />
        <Field label="Бюджет за този човек (€)" value={budget} onChangeText={setBudget} keyboardType="decimal-pad" placeholder="напр. 50" />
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
