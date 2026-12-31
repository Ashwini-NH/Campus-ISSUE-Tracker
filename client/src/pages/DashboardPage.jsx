import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { issueApi } from '../api/client.js';
import StatsBar from '../components/StatsBar.jsx';
import IssueFilters from '../components/IssueFilters.jsx';
import IssueTable from '../components/IssueTable.jsx';
import IssueForm from '../components/IssueForm.jsx';
import StateMessage from '../components/StateMessage.jsx';

const DEFAULT_FILTERS = { q: '', status: '', priority: '', category: '', page: 1 };

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedQ, setDebouncedQ] = useState('');
  const [list, setList] = useState({ items: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [view, setView] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | issue object
  const [actionError, setActionError] = useState('');

  // Wait 300 ms after the user stops typing before searching, to avoid one request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(filters.q), 300);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const loadIssues = useCallback(async () => {
    setView('loading');
    try {
      const data = await issueApi.list(token, { ...filters, q: debouncedQ });
      setList(data);
      setView('ready');
    } catch (err) {
      setError(err.message);
      setView('error');
    }
  }, [token, filters, debouncedQ]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await issueApi.stats(token));
    } catch {
      // Stats are supplementary; the list still works if this fails.
      setStats(null);
    }
  }, [token]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const refresh = () => {
    loadIssues();
    loadStats();
  };

  const handleSave = async (values) => {
    if (editing === 'new') await issueApi.create(token, values);
    else await issueApi.update(token, editing.id, values);
    setEditing(null);
    refresh();
  };

  const handleStatusChange = async (issue, nextStatus) => {
    setActionError('');
    try {
      await issueApi.update(token, issue.id, { status: nextStatus });
      refresh();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleDelete = async (issue) => {
    if (!window.confirm(`Delete "${issue.title}"?`)) return;
    setActionError('');
    try {
      await issueApi.remove(token, issue.id);
      refresh();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <h1>Issues</h1>
        <button className="primary" onClick={() => setEditing('new')}>New issue</button>
      </header>

      <StatsBar stats={stats} />
      <IssueFilters filters={filters} onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))} />

      {actionError && <div className="state error">{actionError}</div>}

      {editing && (
        <IssueForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {view === 'loading' && <StateMessage type="loading" />}
      {view === 'error' && <StateMessage type="error" message={error} onRetry={loadIssues} />}
      {view === 'ready' && (
        list.items.length === 0 ? (
          <StateMessage message="No issues match these filters. Try clearing them or create a new issue." />
        ) : (
          <>
            <IssueTable
              issues={list.items}
              user={user}
              onStatusChange={handleStatusChange}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
            <div className="pager">
              <button
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              >
                Previous
              </button>
              <span>Page {filters.page} of {list.pages} · {list.total} total</span>
              <button
                disabled={filters.page >= list.pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              >
                Next
              </button>
            </div>
          </>
        )
      )}
    </main>
  );
}
