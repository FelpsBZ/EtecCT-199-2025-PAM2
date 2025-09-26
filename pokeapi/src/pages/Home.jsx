// src/pages/Home.jsx
import React, { useEffect, useState, useRef } from "react";
import api from "../service/api";
import PokemonCard from "../components/PokemonCard";
import Header from "../components/Header";
import "./Home.css"; // cria esse arquivo conforme as classes abaixo

export default function Home() {
  const [loadedPokemons, setLoadedPokemons] = useState([]); // pokemons já carregados por infinite scroll
  const [displayPokemons, setDisplayPokemons] = useState([]); // lista mostrada (aplica filtros)
  const [offset, setOffset] = useState(0);
  const limit = 50;
  const [loading, setLoading] = useState(false);

  // estados de filtro
  const [activeType, setActiveType] = useState("");
  const [activeGen, setActiveGen] = useState("");
  const [searchText, setSearchText] = useState("");

  const isFiltering = useRef(false); // evita infinite scroll enquanto filtrado

  // pega batch inicial
  useEffect(() => {
    loadNextBatch();
    // eslint-disable-next-line
  }, []);

  // infinite scroll (apenas quando NÃO estiver filtrando)
  useEffect(() => {
    const onScroll = () => {
      if (isFiltering.current || loading) return;
      if (window.innerHeight + document.documentElement.scrollTop + 2 >= document.documentElement.scrollHeight) {
        loadNextBatch();
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line
  }, [loading]);

  async function loadNextBatch() {
    setLoading(true);
    try {
      const res = await api.get(`pokemon?limit=${limit}&offset=${offset}`);
      const results = res.data.results; // {name, url}

      // buscar detalhes em chunks pequenos para não explodir
      const chunks = [];
      for (let i = 0; i < results.length; i += 10) {
        chunks.push(results.slice(i, i + 10));
      }

      const detailed = [];
      for (const chunk of chunks) {
        const promises = chunk.map((it) => api.get(it.url).then(r => r.data).catch(()=>null));
        const chunkData = await Promise.all(promises);
        chunkData.forEach(d => { if (d) detailed.push(d); });
      }

      setLoadedPokemons((prev) => {
        const next = [...prev, ...detailed];
        // se não houver filtros ativos, atualizar display
        if (!activeType && !activeGen && !searchText) {
          setDisplayPokemons(next);
        } else {
          // se filtros ativos, re-aplica-os sobre next (mantém isFiltering true)
          const filtered = filterList(next, activeType, activeGen, searchText);
          setDisplayPokemons(filtered);
        }
        return next;
      });

      setOffset((o) => o + limit);
    } catch (err) {
      console.error("Erro ao carregar pokemons:", err);
    } finally {
      setLoading(false);
    }
  }

  // função utilitária para filtrar uma lista de detalhes
  function filterList(list, type, gen, text) {
    let out = [...list];

    if (type) {
      out = out.filter(p => p.types?.some(t => t.type.name === type));
    }

    if (gen) {
      // gerar ranges por geração (IDs)
      const ranges = {
        "1": [1, 151],
        "2": [152, 251],
        "3": [252, 386],
        "4": [387, 493],
        "5": [494, 649],
        "6": [650, 721],
        "7": [722, 809],
        "8": [810, 898],
        "9": [899, 1015], // ajuste futuro conforme necessário
      };
      const r = ranges[gen] || [1, 99999];
      out = out.filter(p => p.id >= r[0] && p.id <= r[1]);
    }

    if (text) {
      const t = text.toLowerCase();
      out = out.filter(p => String(p.id).includes(t) || p.name.toLowerCase().includes(t));
    }

    return out;
  }

  // MANEIRA EFICIENTE: quando filtrar por TIPO, usamos endpoint /type/{type}
  const handleFilterType = async (type) => {
    setActiveType(type);
    setSearchText(""); // limpa busca de texto quando aplica filtro (opcional)
    isFiltering.current = !!type || !!activeGen;

    if (!type && !activeGen) {
      // nenhum filtro: mostra os carregados
      setDisplayPokemons(loadedPokemons);
      isFiltering.current = false;
      return;
    }

    setLoading(true);
    try {
      // se temos geração + tipo: primeiro pega lista por tipo, depois filtra por geração usando id ranges
      const res = await api.get(`type/${type}`); // traz pokemons com esse tipo
      const refs = res.data.pokemon.map(p => p.pokemon); // {name, url}

      // buscar detalhes em chunks (apenas os necessários)
      const results = [];
      for (let i = 0; i < refs.length; i += 12) {
        const chunk = refs.slice(i, i + 12);
        const promises = chunk.map(r => api.get(`pokemon/${r.name}`).then(r => r.data).catch(()=>null));
        const chunkData = await Promise.all(promises);
        chunkData.forEach(d => { if (d) results.push(d); });
      }

      // se existir filtro por geração, aplica sobre results; se não, fica só tipo
      const finalList = filterList(results, null, activeGen, null);
      setDisplayPokemons(finalList);
    } catch (err) {
      console.error("Erro filtro por tipo:", err);
      setDisplayPokemons([]);
    } finally {
      setLoading(false);
    }
  };

  // FILTRO POR GERAÇÃO usando endpoint /generation/{id} (mais eficiente)
  const handleFilterGeneration = async (gen) => {
    setActiveGen(gen);
    setSearchText("");
    isFiltering.current = !!gen || !!activeType;

    if (!gen && !activeType) {
      setDisplayPokemons(loadedPokemons);
      isFiltering.current = false;
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`generation/${gen}`);
      const species = res.data.pokemon_species || []; // cada item tem name
      // species não traz url do /pokemon, então usamos nome para buscar pokemon/{name}
      const results = [];
      for (let i = 0; i < species.length; i += 12) {
        const chunk = species.slice(i, i + 12);
        const promises = chunk.map(s => api.get(`pokemon/${s.name}`).then(r => r.data).catch(()=>null));
        const chunkData = await Promise.all(promises);
        chunkData.forEach(d => { if (d) results.push(d); });
      }

      // se existe filtro por tipo, aplica sobre results
      const finalList = filterList(results, activeType, null, null);
      setDisplayPokemons(finalList);
    } catch (err) {
      console.error("Erro filtro por geração:", err);
      setDisplayPokemons([]);
    } finally {
      setLoading(false);
    }
  };

  // busca por texto (filtra lista atual de carregados)
  const handleSearch = (text) => {
    setSearchText(text);
    if (!text) {
      // quando limpa texto, reaplica filtros (se houver) ou mostra carregados
      if (!activeType && !activeGen) {
        setDisplayPokemons(loadedPokemons);
      } else {
        setDisplayPokemons(filterList(loadedPokemons, activeType, activeGen, ""));
      }
      return;
    }
    setDisplayPokemons(filterList(loadedPokemons, activeType, activeGen, text));
  };

  return (
    <div>
      <Header
        onSearch={handleSearch}
        onFilterType={handleFilterType}
        onFilterGeneration={handleFilterGeneration}
        activeType={activeType}
        activeGen={activeGen}
      />

      <div className="pokemon-list">
        {displayPokemons.length === 0 && !loading && (
          <div className="empty">Nenhum Pokémon encontrado para o filtro aplicado.</div>
        )}

        {displayPokemons.map((p) => (
          <PokemonCard key={p.id} pokemon={p} />
        ))}
      </div>

      {loading && <div className="loading">Carregando...</div>}
    </div>
  );
}
