import { useState } from "react";
import { Linking, Text, View } from "react-native";
import * as Location from "expo-location";
import type { Suggestion } from "../lib/types";
import { formatEur } from "../lib/budget";
import { CATEGORY_LABEL } from "../lib/strings";
import { onlineMayArriveLate, onlineShopLinks, priceCompareLink } from "../lib/shops";
import { getNearbyStores, type NearbyStore } from "../lib/api";
import { Button, Card, ErrorBox, Icon, colors, fonts, styles } from "./ui";
import { Pressable } from "react-native";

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
        <Text style={[styles.title, { color: colors.green }]}>около {formatEur(suggestion.estimatedPriceEur)}</Text>
      </View>
      <Text style={[styles.small, { marginBottom: 4 }]}>{CATEGORY_LABEL[suggestion.category] ?? suggestion.category}</Text>
      <Text style={styles.body}>{suggestion.reason}</Text>

      <Text style={[styles.label, { marginTop: 14 }]}>Къде да го купя онлайн</Text>
      {onlineShopLinks(suggestion.searchQuery, suggestion.storeType).map((link) => (
        <ShopRow key={link.name} name={link.name} note={link.note} onPress={() => openLink(link.url)} />
      ))}
      {(() => {
        const compare = priceCompareLink(suggestion.searchQuery);
        return <ShopRow name={compare.name} note={compare.note} onPress={() => openLink(compare.url)} highlight />;
      })()}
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
                Упътване
              </Text>
            </View>
          ))}
        </View>
      )}
      {error && !loading && <ErrorBox message={error} />}

      <Button title={saved ? "Запазен в списъка" : "Запази в списъка"} icon={saved ? "checkmark" : "bookmark-outline"} onPress={onSave} disabled={saved} />
    </Card>
  );
}

/** One shop as a full-width row: name, why it is a good place, and an arrow that opens it. */
function ShopRow({ name, note, onPress, highlight }: { name: string; note: string; onPress: () => void; highlight?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${name}: ${note}`}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.strong, fontSize: 15, color: highlight ? colors.green : colors.text }}>{name}</Text>
        <Text style={styles.small}>{note}</Text>
      </View>
      <Icon name="open-outline" color={colors.muted} />
    </Pressable>
  );
}
