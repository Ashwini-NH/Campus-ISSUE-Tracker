import { ALLOWED_TRANSITIONS, CATEGORY_LABELS, STATUS_LABELS } from '../utils/constants.js';
import { PriorityBadge } from './StatusBadge.jsx';

// Each row shows only the status moves the workflow allows from its current status.
export default function IssueTable({ issues, user, onStatusChange, onEdit, onDelete }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Issue</th>
          <th>Category</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Reporter</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {issues.map((issue) => {
          const canModify = user.role === 'admin' || issue.reporter?.id === user.id;
          return (
            <tr key={issue.id}>
              <td>
                <strong>{issue.title}</strong>
                {issue.description && <div className="muted">{issue.description}</div>}
              </td>
              <td>{CATEGORY_LABELS[issue.category]}</td>
              <td><PriorityBadge priority={issue.priority} /></td>
              <td>
                <select
                  value={issue.status}
                  disabled={!canModify}
                  onChange={(e) => onStatusChange(issue, e.target.value)}
                >
                  <option value={issue.status}>{STATUS_LABELS[issue.status]}</option>
                  {ALLOWED_TRANSITIONS[issue.status].map((next) => (
                    <option key={next} value={next}>{STATUS_LABELS[next]}</option>
                  ))}
                </select>
              </td>
              <td>
                {issue.reporter?.name || 'Unknown'}
                <div className="muted">{new Date(issue.createdAt).toLocaleDateString()}</div>
              </td>
              <td className="actions">
                {canModify && (
                  <>
                    <button onClick={() => onEdit(issue)}>Edit</button>
                    <button onClick={() => onDelete(issue)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
