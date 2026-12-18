"use client";

import HeroInfo from "./HeroInfo";
import Loader from "./Loader";
import { useHeroes } from "./HeroesContext";
import { PUBLIC_ID } from "@/services/api";

function userId(user: Record<string, unknown>) {
  return String(user.publicId ?? user.publicID ?? user.public_id ?? user.id ?? user._id ?? "");
}

function studentNumber(user: Record<string, unknown>) {
  const knownFields = [
    "numero",
    "numeroAluno",
    "numero_aluno",
    "numeroEstudante",
    "numero_estudante",
    "studentNumber",
    "student_number",
    "studentId",
    "student_id",
    "studentNo",
    "student_no",
    "nAluno",
    "n_aluno",
  ];

  for (const field of knownFields) {
    const value = user[field];
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value).trim();
    }
  }

  const entry = Object.entries(user).find(([key, value]) =>
    /student|aluno|estudante|numero|number/i.test(key) &&
    value !== undefined && value !== null && String(value).trim()
  );
  return entry ? String(entry[1]).trim() : "";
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

  const selectedUser = users.find((user) => userId(user) === selectedUserId);
  const selectedStudentNumber = selectedUser ? studentNumber(selectedUser) : "";
  const topHeroes = heroes.filter((hero) => favoriteHeroes.includes(hero.id));

  return (
    <main className="content">
      {(loadingUsers || loadingHeroes) && <Loader />}
      <h2>Top-3 Heróis</h2>

      {!loadingUsers && (
        <section className="user-selector" aria-label="Selecionar aluno">
          <label htmlFor="selected-user">Seleciona o número do aluno</label>
          <select
            id="selected-user"
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
          >
            {users.map((user, index) => {
              const id = userId(user);
              const number = studentNumber(user);
              return id ? (
                <option key={`${id}-${index}`} value={id}>
                  {number
                    ? `N.º ${number}${id === PUBLIC_ID ? " (a tua conta)" : ""}`
                    : `Utilizador${id === PUBLIC_ID ? " (a tua conta)" : ""}`}
                </option>
              ) : null;
            })}
          </select>
          {selectedStudentNumber && (
            <p className="selected-student">Aluno selecionado: {selectedStudentNumber}</p>
          )}
        </section>
      )}

      {error && <p className="api-error" role="alert">{error}</p>}
      <div className="hero-list">
        {topHeroes.map((hero) => (
          <HeroInfo
            key={hero.id}
            name={hero.name}
            image={hero.image}
            superpower={hero.superpower}
          />
        ))}
      </div>
      {!loadingHeroes && topHeroes.length === 0 && (
        <p className="empty-state">
          {heroes.length === 0
            ? "Este aluno ainda não tem super-heróis guardados."
            : "Este aluno ainda não tem heróis no Top 3. Podes ver a lista no Dashboard."}
        </p>
      )}
    </main>
  );
}
