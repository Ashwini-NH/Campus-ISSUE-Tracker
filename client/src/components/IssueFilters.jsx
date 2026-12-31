import { STATUS_LABELS, PRIORITY_LABELS, CATEGORY_LABELS } from '../utils/constants.js';

// Controlled filter bar. Any change resets to page 1, since the result set changes.
export default function IssueFilters({ filters, onChange }) {
  const setField = (key) => (e) => onChange({ [key]: e.target.value, page: 1 });

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search title or description"
        value={filters.q}
        onChange={setField('q')}
      />
      <select value={filters.status} onChange={setField('status')}>
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <select value={filters.priority} onChange={setField('priority')}>
        <option value="">All priorities</option>
        {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <select value={filters.category} onChange={setField('category')}>
        <option value="">All categories</option>
        {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </div>
  );
}
