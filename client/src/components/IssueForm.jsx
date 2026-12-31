import { useState } from 'react';
import { validateIssue } from '../utils/validation.js';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../utils/constants.js';

const EMPTY = { title: '', description: '', category: 'other', priority: 'medium' };

// Used for both "create" (initial is null) and "edit" (initial is the existing issue).
export default function IssueForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    initial
      ? { title: initial.title, description: initial.description || '', category: initial.category, priority: initial.priority }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateIssue(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setSaving(true);
    setServerError('');
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
    } catch (err) {
      // Show the server's message plus any field-level details it returned.
      const details = err.details?.map((d) => d.message).join('; ');
      setServerError(details ? `${err.message}: ${details}` : err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>{initial ? 'Edit issue' : 'New issue'}</h2>
      <div className="form-grid">
        <label className="full">
          Title
          <input name="title" value={values.title} onChange={handleChange} />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>
        <label className="full">
          Description
          <textarea name="description" rows={3} value={values.description} onChange={handleChange} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>
        <label>
          Category
          <select name="category" value={values.category} onChange={handleChange}>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select name="priority" value={values.priority} onChange={handleChange}>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      {serverError && <p className="field-error">{serverError}</p>}
      <div className="form-actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
