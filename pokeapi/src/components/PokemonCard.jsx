// src/components/PokemonCard.jsx
import React from "react";
import "./PokemonCard.css";
import { Link } from "react-router-dom";

function formatId(id) {
  if (!id && id !== 0) return "#---";
  return `#${String(id).padStart(3, "0")}`; // 001, 025, 1000 -> "1000"
}

export default function PokemonCard({ pokemon }) {
  if (!pokemon) return null;

  const sprite =
    pokemon.sprites?.other?.["official-artwork"]?.front_default ||
    pokemon.sprites?.front_default ||
    "";

  return (
    <Link to={`/pokemon/${pokemon.id}`} className="card-link">
      <div className="pokemon-card">
        <div className="card-header">
          <span className="poke-id">{formatId(pokemon.id)}</span>
          <h3 className="poke-name">{pokemon.name}</h3>
        </div>

        <div className="img-wrap">
          {sprite ? (
            <img src={sprite} alt={pokemon.name} />
          ) : (
            <div className="no-sprite">Sem imagem</div>
          )}
        </div>

        <div className="types">
          {pokemon.types?.map((t) => (
            <span key={t.type.name} className={`type ${t.type.name}`}>
              {t.type.name}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
