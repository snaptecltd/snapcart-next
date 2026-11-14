"use client";

import { useState } from "react";

export default function PriceRangeFilter({ value, onChange }) {
  return <PriceRangeInputs key={`${value?.min_price ?? ''}:${value?.max_price ?? ''}`} value={value} onChange={onChange} />;
}

function PriceRangeInputs({ value, onChange }) {
  const [min, setMin] = useState(value?.min_price ?? "");
  const [max, setMax] = useState(value?.max_price ?? "");
  const invalid = (min !== '' && (!Number.isFinite(Number(min)) || Number(min) < 0)) ||
    (max !== '' && (!Number.isFinite(Number(max)) || Number(max) < 0)) ||
    (min !== '' && max !== '' && Number(min) > Number(max));

  return (
    <div className="border rounded-4 p-3 bg-white">
      <div className="fw-bold mb-2">Price Range</div>
      <div className="d-flex gap-2">
        <input
          className="form-control"
          placeholder="Min"
          type="number"
          min="0"
          aria-label="Minimum price"
          aria-invalid={invalid}
          value={min}
          onChange={(e) => setMin(e.target.value)}
          inputMode="numeric"
        />
        <input
          className="form-control"
          placeholder="Max"
          type="number"
          min="0"
          aria-label="Maximum price"
          aria-invalid={invalid}
          value={max}
          onChange={(e) => setMax(e.target.value)}
          inputMode="numeric"
        />
      </div>
      {invalid && <div className="small text-danger mt-2" role="alert">Enter valid prices with minimum no greater than maximum.</div>}

      <button
        className="btn btn-dark w-100 mt-2 rounded-pill"
        type="button"
        disabled={invalid}
        onClick={() =>
          onChange({
            min_price: min ? Number(min) : "",
            max_price: max ? Number(max) : "",
          })
        }
      >
        Apply
      </button>
    </div>
  );
}
