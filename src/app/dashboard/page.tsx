"use client";

import Link from "next/link";
import { useHeroes } from "../components/HeroesContext";
import Loader from "../components/Loader";

export default function Dashboard() {
  const {
    heroes,
    favoriteHeroes,
    deleteHero,
    toggleFavorite,
    restoreLocalHeroes,
    canEdit,
    canRestoreLocalHeroes,
    loadingHeroes,
    error,
  } = useHeroes();

  return (
    <main className="content dashboard">
      <h2>Dashboard</h2>
      <p className="dashboard-intro">Gestão da lista de super-heróis</p>

      {loadingHeroes && <Loader />}
      {canEdit ? <Link className="btn dashboard-add-button" href="/dashboard/new">
        Adicionar Super-Herói
      </Link> : <p className="dashboard-intro">Apenas podes alterar a tua lista.</p>}
      {error && <p className="api-error" role="alert">{error}</p>}
      {canEdit && canRestoreLocalHeroes && !loadingHeroes && heroes.length === 0 && (
        <div className="restore-heroes">
          <p>A lista anterior ainda existe no projeto e pode ser guardada novamente no servidor.</p>
          <button
            className="action-button favorite-button"
            type="button"
            onClick={restoreLocalHeroes}
          >
            Recuperar heróis anteriores
          </button>
        </div>
      )}

      <div className="table-wrapper">
        <table className="heroes-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Imagem</th>
              <th>Nome</th>
              <th>Superpoder</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {heroes.map((hero) => {
              const isFavorite = favoriteHeroes.includes(hero.id);
              return (
                <tr key={hero.id}>
                  <td>{hero.id}</td>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="dashboard-image" src={hero.image} alt={hero.name} />
                  </td>
                  <td>{hero.name}</td>
                  <td>{hero.superpower ? hero.superpower : "N/D"}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="action-button delete-button"
                        onClick={() => deleteHero(hero.id)}
                        disabled={!canEdit}
                      >
                        Eliminar
                      </button>
                      <button
                        className="action-button favorite-button"
                        onClick={() => toggleFavorite(hero.id)}
                        disabled={!canEdit}
                      >
                        {isFavorite ? "Remover Favorito" : "Adicionar Favorito"}
                      </button>
                      {canEdit ? (
                        <Link className="action-button edit-button" href={`/dashboard/${hero.id}`}>
                          Editar
                        </Link>
                      ) : (
                        <span className="action-button edit-button disabled-action" aria-disabled="true">
                          Editar
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {heroes.length === 0 && (
              <tr>
                <td colSpan={5}>Não existem super-heróis na lista.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
