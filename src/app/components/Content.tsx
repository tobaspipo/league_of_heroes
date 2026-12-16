"use client";

import HeroInfo from "./HeroInfo";
import Loader from "./Loader";
import { useHeroes } from "./HeroesContext";

function userId(user: Record<string, unknown>) {
  return String(user.public_id ?? user.publicId ?? user.id ?? user._id ?? "");
}

function userName(user: Record<string, unknown>, id: string) {
  return String(user.name ?? user.username ?? user.email ?? `Utilizador ${id}`);
}

export default function Content() {
  const {
    heroes,
    favoriteHeroes,
    users,
    selectedUserId,
    setSelectedUserId,
    loadingUsers,
    loadingHeroes,
    error,
  } = useHeroes();

  return (
    <main className="content">
      {(loadingUsers || loadingHeroes) && <Loader />}
      <h2>Top-3 Heróis</h2>

      {!loadingUsers && (
        <div className="user-selector">
          <label htmlFor="selected-user">Utilizador Selecionado</label>
          <select
            id="selected-user"
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
          >
            {users.map((user, index) => {
              const id = userId(user);
              return id ? (
                <option key={`${id}-${index}`} value={id}>
                  {userName(user, id)}
                </option>
              ) : null;
            })}
          </select>
        </div>
      )}

      {error && <p className="api-error" role="alert">{error}</p>}
      <div className="hero-list">
        {heroes
          .filter((hero) => favoriteHeroes.includes(hero.id))
          .map((hero) => (
            <HeroInfo
              key={hero.id}
              name={hero.name}
              image={hero.image}
              superpower={hero.superpower}
            />
          ))}
      </div>
    </main>
  );
}
