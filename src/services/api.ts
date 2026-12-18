export const BASE_URL = "https://dwdm-psw-heroes-api.onrender.com/api";

// Set this value in .env.local using the public code sent by email.
export const PUBLIC_ID = process.env.NEXT_PUBLIC_HEROES_PUBLIC_ID ?? "";

export type ApiUser = Record<string, unknown>;

const headers = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

async function readJson(response: Response): Promise<unknown> {
  const body = await response.text();
  if (!response.ok) {
    throw new Error(body || `Pedido falhou (${response.status})`);
  }
  return body ? JSON.parse(body) : null;
}

function arrayFrom<T>(payload: unknown, keys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(record[key])) return record[key] as T[];
    }
  }
  return [];
}

function requirePublicId(publicId = PUBLIC_ID) {
  if (!publicId) {
    throw new Error("Configura NEXT_PUBLIC_HEROES_PUBLIC_ID no ficheiro .env.local.");
  }
  return encodeURIComponent(publicId);
}

export async function getUsers(): Promise<ApiUser[]> {
  const response = await fetch(`${BASE_URL}/users/`, {
    headers,
    cache: "no-store",
  });
  return arrayFrom<ApiUser>(await readJson(response), ["users", "data"]);
}

export async function getHeroes(publicId = PUBLIC_ID): Promise<Hero[]> {
  const id = requirePublicId(publicId);
  const response = await fetch(`${BASE_URL}/users/${id}/`, {
    headers,
    cache: "no-store",
  });
  const result = await readJson(response);
  return arrayFrom<unknown>(result, ["heroes", "data"])
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: Number(item.id ?? item.heroId ?? item.hero_id ?? item._id),
      name: String(item.name ?? ""),
      image: String(item.image ?? ""),
      superpower: String(item.superpower ?? item.power ?? ""),
    }))
    .filter((hero) => Number.isFinite(hero.id));
}

export async function getTop3(publicId = PUBLIC_ID): Promise<unknown[]> {
  const id = requirePublicId(publicId);
  const response = await fetch(`${BASE_URL}/users/${id}/top`, {
    headers,
    cache: "no-store",
  });
  return arrayFrom<unknown>(await readJson(response), ["top", "top3", "heroes", "data"]);
}

export async function saveHeroes(heroes: Hero[]): Promise<void> {
  const response = await fetch("/api/heroes", {
    method: "POST",
    headers,
    body: JSON.stringify(heroes),
  });
  await readJson(response);
}

export async function saveTop3(top3: number[]): Promise<void> {
  const response = await fetch("/api/heroes/top", {
    method: "POST",
    headers,
    body: JSON.stringify(top3),
  });
  await readJson(response);
}

export type Hero = {
  id: number;
  name: string;
  image: string;
  superpower?: string;
};
