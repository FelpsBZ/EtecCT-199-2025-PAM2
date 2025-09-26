// src/components/Header.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Header.css";

const Header = ({ onSearch, onFilterType, onFilterGeneration, activeType, activeGen }) => {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const handleChange = (v) => {
    setValue(v);
    onSearch(v);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim() !== "") {
      // navega direto para a página do Pokémon (por nome ou id)
      navigate(`/pokemon/${value.toLowerCase().trim()}`);
      setValue("");
      onSearch(""); // limpa filtro de texto
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo">Pokédex</h1>
      </div>

      <div className="header-center">
        <input
          className="search-input"
          type="text"
          placeholder="Buscar por nome ou ID e pressione Enter..."
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="header-right">
        <select
          className="filter-select"
          onChange={(e) => onFilterType(e.target.value)}
          value={activeType || ""}
        >
          <option value="">Todos os Tipos</option>
          <option value="normal">Normal</option>
          <option value="fire">Fogo</option>
          <option value="water">Água</option>
          <option value="grass">Planta</option>
          <option value="electric">Elétrico</option>
          <option value="ice">Gelo</option>
          <option value="fighting">Lutador</option>
          <option value="poison">Veneno</option>
          <option value="ground">Terrestre</option>
          <option value="flying">Voador</option>
          <option value="psychic">Psíquico</option>
          <option value="bug">Inseto</option>
          <option value="rock">Pedra</option>
          <option value="ghost">Fantasma</option>
          <option value="dragon">Dragão</option>
          <option value="dark">Noturno</option>
          <option value="steel">Aço</option>
          <option value="fairy">Fada</option>
        </select>

        <select
          className="filter-select"
          onChange={(e) => onFilterGeneration(e.target.value)}
          value={activeGen || ""}
        >
          <option value="">Todas as Gerações</option>
          <option value="1">Geração 1 (Kanto)</option>
          <option value="2">Geração 2 (Johto)</option>
          <option value="3">Geração 3 (Hoenn)</option>
          <option value="4">Geração 4 (Sinnoh)</option>
          <option value="5">Geração 5 (Unova)</option>
          <option value="6">Geração 6 (Kalos)</option>
          <option value="7">Geração 7 (Alola)</option>
          <option value="8">Geração 8 (Galar)</option>
          <option value="9">Geração 9</option>
        </select>
      </div>
    </header>
  );
};

export default Header;
