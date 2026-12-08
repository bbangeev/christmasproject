import { useState } from "react";
import { Linking, Text, View } from "react-native";
import * as Location from "expo-location";
import type { Suggestion } from "../lib/types";
import { formatEur } from "../lib/budget";
import { CATEGORY_LABEL } from "../lib/strings";
import { onlineMayArriveLate, onlineShopLinks } from "../lib/shops";
import { getNearbyStores, type NearbyStore } from "../lib/api";
import { Button, Card, Chip, ErrorBox, colors, styles } from "./ui";

/** One gift idea with its reason, where to buy it online and stores nearby. */
export function SuggestionCard({ suggestion, onSave, saved }: { suggestion: Suggestion; onSave: () => void; saved: boolean }) {
  const [stores, setStores] = useState<NearbyStore[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const findStores = async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Няма разрешение за местоположение. Разрешете го в настройките на телефона или използвайте онлайн магазините.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setStores(await getNearbyStores(pos.coords.latitude, pos.coords.longitude, suggestion.storeType));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Грешка при търсене на магазини.");
    } finally {
      setLoading(false);
    }
  };

  const openLink = (url: string) =>
    Linking.openURL(url).catch(() => setError("Линкът не може да се отвори на това устройство."));

  return (
    <Card>
      <View style={styles.row}>
        <Text style={[styles.title, { flex: 1, marginRight: 8 }]}>{suggestion.title}</Text>
        <Text style={[styles.title, { color: colors.green }]}>~{formatEur(suggestion.estimatedPriceEur)}</Text>
      </View>
      <Text style={[styles.small, { marginBottom: 4 }]}>{CATEGORY_LABEL[suggestion.category] ?? suggestion.category}</Text>
      <Text style={styles.body}>{suggestion.reason}</Text>

      <Text style={[styles.label, { marginTop: 10 }]}>Къде да го купя онлайн</Text>
      <View style={styles.wrap}>
        {onlineShopLinks(suggestion.searchQuery).map((link) => (
          <Chip key={link.name} label={link.name} onPress={() => openLink(link.url)} />
        ))}
      </View>
      {onlineMayArriveLate() && (
        <Text style={[styles.small, { color: colors.warning }]}>
          Поръчка онлайн може да не пристигне до Коледа. Вижте магазините наблизо.
        </Text>
      )}

      {stores === null ? (
        <Button title="Магазини наблизо" variant="secondary" onPress={findStores} loading={loading} />
      ) : stores.length === 0 ? (
        <Text style={[styles.small, { marginVertical: 6 }]}>
          Няма намерени подходящи магазини в радиус 3 км. Опитайте онлайн магазините отгоре.
        </Text>
      ) : (
        <View style={{ marginTop: 6 }}>
          <Text style={styles.label}>Магазини наблизо</Text>
          {stores.slice(0, 5).map((s) => (
            <View key={s.id} style={{ marginBottom: 6 }}>
              <Text style={styles.body}>
                {s.name} · {s.distanceM < 1000 ? `${s.distanceM} м` : `${(s.distanceM / 1000).toFixed(1)} км`}
              </Text>
              {(s.address || s.openingHours) && (
                <Text style={styles.small}>{[s.address, s.openingHours].filter(Boolean).join(" · ")}</Text>
              )}
              <Text style={{ color: colors.red, fontWeight: "600" }} onPress={() => openLink(s.directionsUrl)}>
                Упътване →
              </Text>
            </View>
          ))}
        </View>
      )}
      {error && !loading && <ErrorBox message={error} />}

      <Button title={saved ? "✓ Запазен" : "Запази в списъка"} onPress={onSave} disabled={saved} />
    </Card>
  );
}
