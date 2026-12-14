import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { dictationSupport, joinSpeech, startDictation } from "../lib/speech";
import { Icon, colors, styles } from "./ui";

/**
 * A "speak instead of typing" button for a long text field. What you say is
 * added after the text that is already there, so you can type and talk in turns.
 */
export function VoiceButton({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const support = dictationSupport();

  useEffect(() => () => stopRef.current?.(), []);

  const start = async () => {
    setError(null);
    if (support === "keyboard") {
      setShowHint((v) => !v);
      return;
    }
    const before = value;
    try {
      setListening(true);
      stopRef.current = await startDictation({
        onText: (heard) => onChange(joinSpeech(before, heard)),
        onEnd: () => {
          stopRef.current = null;
          setListening(false);
        },
        onError: (message) => setError(message),
      });
    } catch (e) {
      setListening(false);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const stop = () => stopRef.current?.();

  return (
    <View style={{ marginBottom: 10 }}>
      <Pressable
        onPress={listening ? stop : start}
        accessibilityRole="button"
        accessibilityLabel={listening ? "Спри диктуването" : "Диктувай описанието"}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          paddingVertical: 8,
          paddingHorizontal: 14,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: listening ? colors.red : colors.green,
          backgroundColor: listening ? colors.red : "#fff",
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icon name={listening ? "stop-circle" : "mic-outline"} color={listening ? "#fff" : colors.green} style={{ marginRight: 6 }} />
        <Text style={{ color: listening ? "#fff" : colors.green, fontWeight: "700" }}>
          {listening ? "Слушам… натиснете за стоп" : "Диктувай"}
        </Text>
      </Pressable>
      {listening && <Text style={[styles.small, { marginTop: 4 }]}>Говорете на български. Текстът се добавя в полето.</Text>}
      {showHint && (
        <Text style={[styles.small, { marginTop: 4 }]}>
          В Expo Go диктуването става с микрофона на клавиатурата: докоснете полето „Описание“ и натиснете иконата на микрофон на
          клавиатурата (Gboard на Android, клавиатурата на iPhone). Тя разбира български, ако е добавен като език на клавиатурата.
          Вграденият бутон работи в браузъра и в собствена версия на приложението (npx expo run:android).
        </Text>
      )}
      {error && <Text style={[styles.small, { marginTop: 4, color: colors.warning }]}>{error}</Text>}
    </View>
  );
}
