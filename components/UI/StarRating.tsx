import React from "react";

interface Props {
  value: number; // 0–5
  starCount?: number;
}

// Read-only star rating (replaces the unmaintained react-star-rating-component,
// which only supports React 15/16). Same look: gold filled, dark empty stars.
const StarRating: React.FC<Props> = ({ value, starCount = 5 }) => (
  <div
    className="inline-flex text-lg leading-none"
    role="img"
    aria-label={`${value} / ${starCount}`}
  >
    {Array.from({ length: starCount }, (_, i) => (
      <span key={i} style={{ color: i < Math.round(value) ? "#ffb400" : "#333" }}>
        ★
      </span>
    ))}
  </div>
);

export default StarRating;
