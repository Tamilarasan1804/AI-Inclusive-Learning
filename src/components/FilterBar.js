import React from "react";

// Update these arrays for your app
const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "general", label: "General" },
  { key: "politics", label: "Politics" },
  { key: "science", label: "Science & Tech" },
  { key: "economy", label: "Economy" },
  { key: "environment", label: "Environment" },
  { key: "sports", label: "Sports" },
  { key: "exams", label: "Exam Focus" },
];

const COUNTRIES = [
  { key: "all", label: "All" },
  { key: "in", label: "India" },
  { key: "us", label: "USA" },
  { key: "uk", label: "UK" },
  { key: "global", label: "Global" },
];

const STATES = [
  { key: "", label: "All" },
  { key: "up", label: "Uttar Pradesh" },
  { key: "mh", label: "Maharashtra" },
  { key: "tn", label: "Tamil Nadu" },
  // Add more states as needed
];

const EXAMS = [
  { key: "all", label: "All Exams" },
  { key: "upsc", label: "UPSC" },
  { key: "ssc", label: "SSC" },
  { key: "bank", label: "Banking" },
  { key: "other", label: "Other Exams" },
];

export default function FilterBar({
  filters,
  setFilters,
  onApplyFilters // Optional: callback if you want "Apply" button logic
}) {
  return (
    <div className="filters-popup" style={{
      position: "absolute",
      top: "54px",
      right: "0",
      background: "#eaf7ff",
      borderRadius: "16px",
      boxShadow: "0 4px 18px rgba(30,125,200,0.11)",
      padding: "18px 24px",
      display: "flex",
      gap: "18px",
      zIndex: 1002
    }}>
      <select
        value={filters.category}
        onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
      >
        {CATEGORIES.map(cat => (
          <option key={cat.key} value={cat.key}>
            {cat.label}
          </option>
        ))}
      </select>
      <select
        value={filters.country}
        onChange={e => setFilters(f => ({ ...f, country: e.target.value }))}
      >
        {COUNTRIES.map(cty => (
          <option key={cty.key} value={cty.key}>
            {cty.label}
          </option>
        ))}
      </select>
      <select
        value={filters.state}
        onChange={e => setFilters(f => ({ ...f, state: e.target.value }))}
      >
        {STATES.map(st => (
          <option key={st.key} value={st.key}>
            {st.label}
          </option>
        ))}
      </select>
      <select
        value={filters.exam}
        onChange={e => setFilters(f => ({ ...f, exam: e.target.value }))}
      >
        {EXAMS.map(ex => (
          <option key={ex.key} value={ex.key}>
            {ex.label}
          </option>
        ))}
      </select>
      <input
        type="date"
        value={filters.dateFrom}
        onChange={e => setFilters(f => ({ ...f, dateFrom: e.target.value }))}
        placeholder="From"
      />
      <input
        type="date"
        value={filters.dateTo}
        onChange={e => setFilters(f => ({ ...f, dateTo: e.target.value }))}
        placeholder="To"
      />
      <input
        type="text"
        value={filters.keyword}
        placeholder="Search..."
        onChange={e => setFilters(f => ({ ...f, keyword: e.target.value }))}
        style={{ minWidth: 100 }}
      />
      {/* Apply button, you can use onApplyFilters or fetchNews automatically on change */}
      {/* <button onClick={onApplyFilters}>Apply</button> */}
    </div>
  );
}
