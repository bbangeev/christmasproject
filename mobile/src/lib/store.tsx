import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AppData, ClassMembership, Gift, Person } from "./types";

const STORAGE_KEY = "christmas-gifts/v1";

type Store = {
  data: AppData;
  loaded: boolean;
  addPerson: (person: Omit<Person, "id" | "gifts" | "createdAt">) => Person;
  updatePerson: (id: string, changes: Partial<Person>) => void;
  removePerson: (id: string) => void;
  addGift: (personId: string, gift: Omit<Gift, "id">) => void;
  updateGift: (personId: string, giftId: string, changes: Partial<Gift>) => void;
  removeGift: (personId: string, giftId: string) => void;
  setTotalBudget: (value: number | undefined) => void;
  setSnow: (on: boolean) => void;
  addClass: (membership: Omit<ClassMembership, "joinedAt">) => void;
  removeClass: (groupId: string) => void;
  resetAll: () => void;
};

const StoreContext = createContext<Store | null>(null);

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Keeps all app data in memory and saves it on the phone on every change. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>({ people: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setData(JSON.parse(raw));
      })
      .catch((e) => console.warn("Could not load saved data", e))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((e) => console.warn("Could not save data", e));
  }, [data, loaded]);

  const mapPerson = useCallback((id: string, fn: (p: Person) => Person) => {
    setData((d) => ({ ...d, people: d.people.map((p) => (p.id === id ? fn(p) : p)) }));
  }, []);

  const store = useMemo<Store>(
    () => ({
      data,
      loaded,
      addPerson: (input) => {
        const person: Person = { ...input, id: newId(), gifts: [], createdAt: Date.now() };
        setData((d) => ({ ...d, people: [...d.people, person] }));
        return person;
      },
      updatePerson: (id, changes) => mapPerson(id, (p) => ({ ...p, ...changes })),
      removePerson: (id) => setData((d) => ({ ...d, people: d.people.filter((p) => p.id !== id) })),
      addGift: (personId, gift) => mapPerson(personId, (p) => ({ ...p, gifts: [...p.gifts, { ...gift, id: newId() }] })),
      updateGift: (personId, giftId, changes) =>
        mapPerson(personId, (p) => ({ ...p, gifts: p.gifts.map((g) => (g.id === giftId ? { ...g, ...changes } : g)) })),
      removeGift: (personId, giftId) =>
        mapPerson(personId, (p) => ({ ...p, gifts: p.gifts.filter((g) => g.id !== giftId) })),
      setTotalBudget: (value) => setData((d) => ({ ...d, totalBudgetEur: value })),
      setSnow: (on) => setData((d) => ({ ...d, snowOff: !on })),
      addClass: (membership) =>
        setData((d) => ({
          ...d,
          classes: [
            ...(d.classes ?? []).filter((c) => c.groupId !== membership.groupId),
            { ...membership, joinedAt: Date.now() },
          ],
        })),
      removeClass: (groupId) => setData((d) => ({ ...d, classes: (d.classes ?? []).filter((c) => c.groupId !== groupId) })),
      resetAll: () => setData({ people: [] }),
    }),
    [data, loaded, mapPerson],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
