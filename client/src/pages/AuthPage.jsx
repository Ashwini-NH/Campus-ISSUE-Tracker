
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { validateAuth } from '../utils/validation.js';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';

  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedValues = {
      ...values,
      [name]: value
    };

    setValues(updatedValues);
    setServerError('');

    if (submitted) {
      setErrors(validateAuth(updatedValues, mode));
    }
  };

  // Handle login, registration and demo login
  const run = async (action) => {
    if (busy) return;

    setBusy(true);
    setServerError('');

    try {
      await action();
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Authentication error:', err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Authentication failed. Please try again.';

      setServerError(message);
    } finally {
      setBusy(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setSubmitted(true);
    setServerError('');

    const fieldErrors = validateAuth(values, mode);
    setErrors(fieldErrors);

    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

    const email = values.email.trim();

    if (isRegister) {
      await run(() =>
        register({
          name: values.name.trim(),
          email,
          password: values.password
        })
      );
    } else {
      await run(() =>
        login({
          email,
          password: values.password
        })
      );
    }
  };

  // Demo login
  const handleDemoLogin = () => {
    run(() => demoLogin());
  };

  return (
    <main className="auth-page">

      {/* LEFT BRANDING PANEL */}
      <section className="auth-brand">

        <div className="brand-content">

          <div className="brand-logo">
            <span className="brand-logo-icon">🎓</span>

            <span>
              Campus<span className="brand-highlight">Track</span>
            </span>
          </div>

          <div className="brand-message">

            <span className="brand-tagline">
              CAMPUS MANAGEMENT MADE SIMPLE
            </span>

            <h1>
              Every issue matters.
              <br />
              <span>Every solution counts.</span>
            </h1>

            <p>
              A smarter way to report, manage and track campus
              maintenance issues — all in one place.
            </p>

            <div className="brand-benefits">
              <div>✓ Easy issue reporting</div>
              <div>✓ Real-time issue status tracking</div>
              <div>✓ Organised campus management</div>
            </div>

          </div>

          <div className="brand-footer">
            Campus Issue Tracker · Manage better, together.
          </div>

        </div>

        <div className="brand-decoration decoration-one" />
        <div className="brand-decoration decoration-two" />

      </section>

      {/* RIGHT AUTHENTICATION PANEL */}
      <section className="auth-form-section">

        <div className="auth-card">

          <div className="auth-mobile-logo">
            🎓 Campus<span>Track</span>
          </div>

          {/* HEADING */}
          <div className="auth-heading">

            <span className="auth-eyebrow">
              {isRegister ? 'GET STARTED TODAY' : 'WELCOME BACK'}
            </span>

            <h2>
              {isRegister
                ? 'Create your account'
                : 'Welcome back!'}
            </h2>

            <p>
              {isRegister
                ? 'Join Campus Issue Tracker and start managing campus issues.'
                : 'Sign in to continue managing your campus issues.'}
            </p>

          </div>

          {/* SERVER ERROR */}
          {serverError && (
            <div className="auth-server-error" role="alert">
              {serverError}
            </div>
          )}

          {/* AUTHENTICATION FORM */}
          <form onSubmit={handleSubmit} noValidate>

            {/* NAME FIELD */}
            {isRegister && (
              <label className="auth-label">

                Full name

                <input
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={values.name}
                  onChange={handleChange}
                  autoComplete="name"
                  disabled={busy}
                  aria-invalid={submitted && !!errors.name}
                />

                {submitted && errors.name && (
                  <span className="field-error">
                    {errors.name}
                  </span>
                )}

              </label>
            )}

            {/* EMAIL FIELD */}
            <label className="auth-label">

              Email address

              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
                autoComplete="email"
                disabled={busy}
                aria-invalid={submitted && !!errors.email}
              />

              {submitted && errors.email && (
                <span className="field-error">
                  {errors.email}
                </span>
              )}

            </label>

            {/* PASSWORD FIELD */}
            <label className="auth-label">

              Password

              <div className="password-wrapper">

                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  autoComplete={
                    isRegister
                      ? 'new-password'
                      : 'current-password'
                  }
                  disabled={busy}
                  aria-invalid={submitted && !!errors.password}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  disabled={busy}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

              {submitted && errors.password && (
                <span className="field-error">
                  {errors.password}
                </span>
              )}

            </label>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="auth-submit"
              disabled={busy}
            >
              {busy
                ? 'Please wait...'
                : isRegister
                  ? 'Create account →'
                  : 'Sign in →'}
            </button>

          </form>

          {/* DEMO LOGIN DIVIDER */}
          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* DEMO LOGIN */}
          <button
            type="button"
            className="auth-demo-button"
            onClick={handleDemoLogin}
            disabled={busy}
          >
            <span className="demo-icon">◈</span>
            Try the demo workspace
          </button>

          {/* SWITCH LOGIN / REGISTER */}
          <p className="auth-switch">

            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                New to CampusTrack?{' '}
                <Link to="/register">Create an account</Link>
              </>
            )}

          </p>

          {/* SECURITY MESSAGE */}
          <p className="auth-security">
            Secure access to your campus issue management workspace.
          </p>

        </div>

      </section>

    </main>
  );
}
