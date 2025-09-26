import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../service/api";
import TypeBadge from "../components/TypeBadge";

export default function PokemonDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pokemon, setPokemon] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchPokemon() {
      try {
        const res = await api.get(`pokemon/${id}`);
        setPokemon(res.data);
        setError(false);
      } catch {
        setError(true);
      }
    }
    fetchPokemon();
  }, [id]);

  if (error) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>❌ Pokémon não encontrado.</p>
        <button onClick={() => navigate("/")}>Voltar</button>
      </div>
    );
  }

  if (!pokemon) return <p style={{textAlign:"center"}}>Carregando...</p>;

const sprite =
  pokemon.sprites?.other?.['official-artwork']?.front_default ||
  pokemon.sprites?.front_default ||
  "";

return (
  <div style={{ padding:20, textAlign:"center" }}>
    <h1 style={{ textTransform:"capitalize" }}>{pokemon.name}</h1>
    {sprite ? <img src={sprite} alt={pokemon.name} width={200} height={200} /> : <div>Sem imagem</div>}
    <div style={{ marginTop:10 }}>
      {pokemon.types?.map(t => <span key={t.type.name} style={{margin:4, padding:6, background:"#eee", borderRadius:8}}>{t.type.name}</span>)}
    </div>
    <h2 style={{ marginTop:20 }}>Stats</h2>
    <ul style={{listStyle:"none", padding:0, maxWidth:400, margin:"0 auto"}}>
      {pokemon.stats.map(s => (<li key={s.stat.name} style={{display:"flex", justifyContent:"space-between"}}><span>{s.stat.name}</span><span>{s.base_stat}</span></li>))}
    </ul>
  </div>
)
}
