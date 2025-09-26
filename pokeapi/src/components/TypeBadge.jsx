import React from "react";

const typeColors = {
  fire: "#F08030",
  water: "#6890F0",
  grass: "#78C850",
  electric: "#F8D030",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dark: "#705848",
  dragon: "#7038F8",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
  normal: "#A8A878",
};

export default function TypeBadge({ type }) {
  return (
    <span
      style={{
        background: typeColors[type] || "#AAA",
        color: "white",
        padding: "4px 8px",
        borderRadius: "12px",
        margin: "0 4px",
        fontSize: "12px",
        textTransform: "capitalize",
      }}
    >
      {type}
    </span>
  );
}
