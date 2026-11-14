"use client";
import { useState } from 'react';

export default function CheckboxFilterGroup({
  title,
  options = [],
  selected = [],
  onToggle,
}) {
  const [search, setSearch] = useState('');
  if (!options?.length) return null;
  const visibleOptions = options.filter(option => selected.includes(String(option.value)) || String(option.label).toLowerCase().includes(search.toLowerCase()));

  return (
    <fieldset className="border rounded-4 p-3 bg-white mt-3" aria-label={title}>
      <div className="fw-bold mb-2">{title}</div>

      {options.length > 8 && (
        <input type="search" className="form-control form-control-sm mb-3" aria-label={`Search ${title}`} placeholder={`Search ${title}`} value={search} onChange={event => setSearch(event.target.value)} />
      )}

      <div className="d-flex flex-column gap-2" style={{ maxHeight: 260, overflow: "auto" }}>
        {!visibleOptions.length && <span className="small text-muted">No matching options</span>}
        {visibleOptions.map((opt) => {
          const checked = selected.includes(String(opt.value));
          const disabled = !checked && opt.count === 0;
          return (
            <label key={opt.value} className={`d-flex align-items-start gap-2 py-1 ${disabled ? 'text-muted' : ''}`} style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}>
              <input
                className="form-check-input flex-shrink-0"
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(String(opt.value))}
              />
              <span className="small" style={{ overflowWrap: 'anywhere' }}>{opt.label}</span>
              {typeof opt.count === "number" && (
                <span className="ms-auto small text-muted">{opt.count}</span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
