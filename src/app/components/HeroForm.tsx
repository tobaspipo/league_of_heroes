"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { type Hero } from "@/services/api";
import { useHeroes } from "./HeroesContext";

type HeroFormValues = {
  id: number;
  name: string;
  image: string;
  superpower: string;
};

const emptyHero: HeroFormValues = {
  id: 0,
  name: "",
  image: "",
  superpower: "",
};

export default function HeroForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { heroes, submitHero, canEdit } = useHeroes();
  const editingId = id === "new" ? null : Number(id);
  const existingHero = editingId === null
    ? undefined
    : heroes.find((hero) => hero.id === editingId);
  const [draft, setDraft] = useState<{
    routeId: string;
    values: HeroFormValues;
  } | null>(null);
  const initialValues: HeroFormValues = existingHero
    ? {
        id: existingHero.id,
        name: existingHero.name,
        image: existingHero.image,
        superpower: existingHero.superpower ?? "",
      }
    : emptyHero;
  const formData = draft?.routeId === id ? draft.values : initialValues;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setDraft((currentDraft) => {
      const currentValues = currentDraft?.routeId === id
        ? currentDraft.values
        : initialValues;
      return {
        routeId: id,
        values: { ...currentValues, [name]: value },
      };
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const hero: Hero = { ...formData };
    submitHero(hero);
    router.push("/dashboard");
  }

  const isEditing = editingId !== null;

  return (
    <main className="content hero-form-page">
      <h2>{isEditing ? "Editar Super-Herói" : "Adicionar Super-Herói"}</h2>
      {!canEdit ? (
        <p>Seleciona o teu utilizador para editar a tua lista.</p>
      ) : isEditing && !existingHero ? (
        <p>Não foi encontrado nenhum super-herói com esse ID.</p>
      ) : (
        <form className="hero-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Nome</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="image">Imagem (URL)</label>
          <input
            id="image"
            name="image"
            type="text"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://exemplo.com/imagem.jpg"
            required
          />

          <label htmlFor="superpower">Superpoder</label>
          <input
            id="superpower"
            name="superpower"
            type="text"
            value={formData.superpower}
            onChange={handleChange}
          />

          <div className="hero-form-actions">
            <button className="btn" type="submit">Gravar</button>
            <Link className="btn secondary-button" href="/dashboard">Voltar</Link>
          </div>
        </form>
      )}
    </main>
  );
}
