import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../../lib/store";
import { Button, Card, EmptyState, SectionTitle, styles } from "../../components/ui";

/** My class gift draws, plus buttons to create or join one. */
export default function ClassesScreen() {
  const { data } = useStore();
  const classes = data.classes ?? [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.body}>
          Всеки в класа тегли случаен съученик и му подарява нещо, без той да знае от кого е. Администраторът
          (учителят или някой ученик) създава класа и задава лимит на цената. Приложението предлага подаръци в този
          лимит.
        </Text>
        <Text style={[styles.small, { marginTop: 6 }]}>
          Всички телефони трябва да са свързани към същия Wi-Fi като компютъра, на който работи сървърът.
        </Text>
      </Card>

      <SectionTitle>Моите класове</SectionTitle>
      {classes.length === 0 && (
        <EmptyState icon="people-outline" title="Още не сте в клас" text="Влезте с кода от администратора или създайте нов клас." />
      )}
      {classes.map((c) => (
        <Pressable
          key={c.groupId}
          onPress={() => router.push({ pathname: "/class/[id]", params: { id: c.groupId } })}
          accessibilityRole="button"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Card>
            <View style={styles.row}>
              <Text style={[styles.title, { flex: 1, marginRight: 8 }]} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.small}>{c.adminToken ? "администратор" : "участник"}</Text>
            </View>
          </Card>
        </Pressable>
      ))}

      <View style={{ marginTop: 8 }}>
        <Button title="Влез с код" onPress={() => router.push("/class/join")} />
        <Button title="+ Създай клас" variant="secondary" onPress={() => router.push("/class/new")} />
      </View>
    </ScrollView>
  );
}
