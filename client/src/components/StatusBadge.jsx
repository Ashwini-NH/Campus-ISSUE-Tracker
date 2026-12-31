import { STATUS_LABELS, PRIORITY_LABELS } from '../utils/constants.js';

// Badge classes (status-open, priority-high, ...) are styled in index.css.
export function StatusBadge({ status }) {
  return <span className={`badge status-${status}`}>{STATUS_LABELS[status]}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge priority-${priority}`}>{PRIORITY_LABELS[priority]}</span>;
}
