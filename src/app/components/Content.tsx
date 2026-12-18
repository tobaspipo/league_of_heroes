"use client";

import { useMemo, useState } from "react";
import HeroInfo from "./HeroInfo";
import Loader from "./Loader";
import { useHeroes } from "./HeroesContext";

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
  const [studentSearch, setStudentSearch] = useState("");

  const selectedUser = users.find((user) => userId(user) === selectedUserId);
  const selectedStudentNumber = selectedUser ? studentNumber(selectedUser) : "";
  const matchingUsers = useMemo(() => {
    const query = studentSearch.trim();
    if (!query) return [];
    return users.filter((user) => studentNumber(user).includes(query));
  }, [studentSearch, users]);

  function handleStudentSearch(value: string) {
    setStudentSearch(value);
    const query = value.trim();
    if (!query) return;

    const exactMatches = users.filter((user) => studentNumber(user) === query);
    if (exactMatches.length === 1) {
      const id = userId(exactMatches[0]);
      if (id) setSelectedUserId(id);
    }
  }

  return (
    <main className="content">
      {(loadingUsers || loadingHeroes) && <Loader />}
      <h2>Top-3 Heróis</h2>

      {!loadingUsers && (
        <section className="user-selector" aria-label="Procurar aluno">
          <label htmlFor="existing-user-id">Ou seleciona pelo ID público</label>
          <select
            id="existing-user-id"
            value={selectedUserId}
            onChange={(event) => {
              const id = event.target.value;
              setSelectedUserId(id);
              const user = users.find((item) => userId(item) === id);
              setStudentSearch(user ? studentNumber(user) : "");
            }}
          >
            {users.map((user, index) => {
              const id = userId(user);
              const number = studentNumber(user);
              return id ? (
                <option key={`${id}-${index}`} value={id}>
                  {number ? `Nº ${number} — ${id}` : id}
                </option>
              ) : null;
            })}
          </select>          <label htmlFor="student-search">Procurar pelo número de aluno</label>
          <input
            id="student-search"
            type="search"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Escreve o número de aluno"
            value={studentSearch}
            onChange={(event) => handleStudentSearch(event.target.value)}
          />
          {selectedStudentNumber && (
            <p className="selected-student">Aluno selecionado: {selectedStudentNumber}</p>
          )}
          {studentSearch.trim() && (
            <div className="student-search-results" role="listbox" aria-label="Resultados da pesquisa">
              {matchingUsers.length ? matchingUsers.map((user, index) => {
                const id = userId(user);
                const number = studentNumber(user);
                return id && number ? (
                  <button
                    className="student-result"
                    type="button"
                    role="option"
                    aria-selected={id === selectedUserId}
                    key={`${number}-${index}`}
                    onClick={() => {
                      setSelectedUserId(id);
                      setStudentSearch(number);
                    }}
                  >
                    {number}
                  </button>
                ) : null;
              }) : <p className="student-search-empty">Não foi encontrado nenhum aluno com esse número.</p>}
            </div>
          )}
        </section>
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
