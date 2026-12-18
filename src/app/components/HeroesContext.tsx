"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getHeroes,
  getTop3,
  getUsers,
  PUBLIC_ID,
  saveHeroes,
  saveTop3,
  type ApiUser,
  type Hero,
} from "@/services/api";
import localHeroes from "../../shared/heroes";

type HeroesContextType = {
  heroes: Hero[];
  favoriteHeroes: number[];
  users: ApiUser[];
  selectedUserId: string;
  loadingUsers: boolean;
  loadingHeroes: boolean;
  canEdit: boolean;
  canRestoreLocalHeroes: boolean;
  error: string | null;
  setSelectedUserId: (id: string) => void;
  deleteHero: (id: number) => void;
  toggleFavorite: (id: number) => void;
  submitHero: (hero: Hero) => void;
  restoreLocalHeroes: () => void;
};

const HeroesContext = createContext<HeroesContextType | undefined>(undefined);

function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : "Ocorreu um erro ao comunicar com o servidor.";
}

function heroIdsFromTop(top: unknown[]): number[] {
  return top
    .map((item) => {
      if (typeof item === "number" || typeof item === "string") return Number(item);
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const hero = record.hero && typeof record.hero === "object"
          ? record.hero as Record<string, unknown>
          : undefined;
        return Number(record.id ?? record.heroId ?? record.hero_id ?? hero?.id);
      }
      return Number.NaN;
    })
    .filter((id) => Number.isFinite(id));
}

export function HeroesProvider({ children }: { children: ReactNode }) {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [favoriteHeroes, setFavoriteHeroes] = useState<number[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [selectedUserId, setSelectedUserIdState] = useState(PUBLIC_ID);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingHeroes, setLoadingHeroes] = useState(Boolean(PUBLIC_ID));
  const [canRestoreLocalHeroes, setCanRestoreLocalHeroes] = useState(false);
  const [error, setError] = useState<string | null>(
    PUBLIC_ID ? null : "Configura NEXT_PUBLIC_HEROES_PUBLIC_ID no ficheiro .env.local."
  );

  const canEdit = Boolean(PUBLIC_ID) && selectedUserId === PUBLIC_ID;

  useEffect(() => {
    let active = true;
    getUsers()
      .then((loadedUsers) => {
        if (active) setUsers(loadedUsers);
      })
      .catch((requestError: unknown) => {
        if (active) setError(messageFrom(requestError));
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedUserId) return;

    Promise.allSettled([getHeroes(selectedUserId), getTop3(selectedUserId)])
      .then(([heroesResult, topResult]) => {
        if (!active) return;

        const errors: string[] = [];
        if (heroesResult.status === "fulfilled") {
          setHeroes(heroesResult.value);
          setCanRestoreLocalHeroes(heroesResult.value.length === 0);
        } else {
          setHeroes([]);
          setCanRestoreLocalHeroes(false);
          errors.push(`Heróis: ${messageFrom(heroesResult.reason)}`);
        }

        if (topResult.status === "fulfilled") {
          setFavoriteHeroes(heroIdsFromTop(topResult.value));
        } else {
          setFavoriteHeroes([]);
          errors.push(`Top 3: ${messageFrom(topResult.reason)}`);
        }

        setError(errors.length ? errors.join(" ") : null);
      })
      .finally(() => {
        if (active) setLoadingHeroes(false);
      });

    return () => {
      active = false;
    };
  }, [selectedUserId]);

  function persist(request: Promise<void>) {
    request.catch((requestError: unknown) => setError(messageFrom(requestError)));
  }

  function changeSelectedUserId(id: string) {
    if (id === selectedUserId) return;
    setError(null);
    setLoadingHeroes(Boolean(id));
    setCanRestoreLocalHeroes(false);
    setSelectedUserIdState(id);
  }

  function deleteHero(id: number) {
    if (!canEdit) return;
    const updatedHeroes = heroes.filter((hero) => hero.id !== id);
    const updatedTop = favoriteHeroes.filter((favoriteId) => favoriteId !== id);
    setHeroes(updatedHeroes);
    setFavoriteHeroes(updatedTop);
    persist(saveHeroes(updatedHeroes));
    if (updatedTop.length !== favoriteHeroes.length) persist(saveTop3(updatedTop));
  }

  function toggleFavorite(id: number) {
    if (!canEdit) return;
    const updatedTop = favoriteHeroes.includes(id)
      ? favoriteHeroes.filter((favoriteId) => favoriteId !== id)
      : [...favoriteHeroes, id];
    setFavoriteHeroes(updatedTop);
    persist(saveTop3(updatedTop));
  }

  function submitHero(hero: Hero) {
    if (!canEdit) return;
    const updatedHeroes = hero.id !== 0
      ? heroes.map((currentHero) => currentHero.id === hero.id ? hero : currentHero)
      : [
          ...heroes,
          {
            ...hero,
            id: Math.max(0, ...heroes.map((currentHero) => currentHero.id)) + 1,
          },
        ];
    setHeroes(updatedHeroes);
    persist(saveHeroes(updatedHeroes));
  }

  async function restoreLocalHeroes() {
    if (!canEdit || !canRestoreLocalHeroes || heroes.length > 0) return;

    const restoredHeroes: Hero[] = localHeroes.map((hero) => ({
      id: Number(hero.id),
      name: hero.name,
      image: hero.image,
      superpower: hero.superpower,
    }));
    const restoredTop = [1, 5, 6].filter((id) =>
      restoredHeroes.some((hero) => hero.id === id)
    );

    setHeroes(restoredHeroes);
    setFavoriteHeroes(restoredTop);
    setCanRestoreLocalHeroes(false);
    try {
      await Promise.all([saveHeroes(restoredHeroes), saveTop3(restoredTop)]);
      setError(null);
    } catch (requestError) {
      setHeroes([]);
      setFavoriteHeroes([]);
      setCanRestoreLocalHeroes(true);
      setError(messageFrom(requestError));
    }
  }

  return (
    <HeroesContext.Provider
      value={{
        heroes,
        favoriteHeroes,
        users,
        selectedUserId,
        loadingUsers,
        loadingHeroes,
        canEdit,
        canRestoreLocalHeroes,
        error,
        setSelectedUserId: changeSelectedUserId,
        deleteHero,
        toggleFavorite,
        submitHero,
        restoreLocalHeroes,
      }}
    >
      {children}
    </HeroesContext.Provider>
  );
}

export function useHeroes() {
  const context = useContext(HeroesContext);
  if (!context) {
    throw new Error("useHeroes deve ser utilizado dentro de HeroesProvider");
  }
  return context;
}
