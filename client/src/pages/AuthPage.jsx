import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { validateAuth } from '../utils/validation.js';

// One component serves both login and register; the "mode" prop switches the fields and submit behavior.
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const run = async (action) => {
    setBusy(true);
    setServerError('');
    try {
      await action();
      navigate('/');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fieldErrors = validateAuth(values, mode);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    const email = values.email.trim();
    run(() =>
      isRegister
        ? register({ name: values.name.trim(), email, password: values.password })
        : login({ email, password: values.password })
    );
  };

  return (
    <div className="auth-wrap">
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      <form onSubmit={handleSubmit} noValidate>
        {isRegister && (
          <label>
            Name
            <input name="name" value={values.name} onChange={handleChange} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={values.email} onChange={handleChange} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label>
          Password
          <input name="password" type="password" value={values.password} onChange={handleChange} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>
        {serverError && <p className="field-error">{serverError}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
        </button>
      </form>
      <button onClick={() => run(demoLogin)} disabled={busy} style={{ marginTop: '0.75rem', width: '100%' }}>
        Try the demo workspace
      </button>
      <p className="muted">
        {isRegister ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Register</Link></>}
      </p>
    </div>
  );
}
