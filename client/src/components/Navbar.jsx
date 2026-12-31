import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <nav className="navbar">
      <strong>Campus Issue Tracker</strong>
      <span>
        {user.name}
        <button onClick={logout} style={{ marginLeft: '1rem' }}>Log out</button>
      </span>
    </nav>
  );
}
