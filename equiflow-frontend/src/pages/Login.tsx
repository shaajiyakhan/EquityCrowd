import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError, reset } from '../features/auth/authSlice';
import type { AppDispatch, RootState } from '../app/store';
import { useNavigate, Link } from 'react-router-dom';
import '../App.css';

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });

  useEffect(() => {
    dispatch(reset());
    return () => { dispatch(clearError()); };
  }, [dispatch]);

  const validate = () => {
    const errors = { email: '', password: '' };
    let valid = true;

    if (!form.email) {
      errors.email = 'Email is required.';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = 'Enter a valid email address.';
      valid = false;
    }

    if (!form.password) {
      errors.password = 'Password is required.';
      valid = false;
    }

    setFieldErrors(errors);
    return valid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await dispatch(loginUser({ email: form.email, password: form.password }));

    if (loginUser.fulfilled.match(result)) {
      const role = result.payload.role;
      if (role === 'ISSUER') navigate('/issuer/kyc');
      else if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'INVESTOR') navigate('/investor/dashboard');
      else navigate('/');
    }
  };

  return (
    <div className="ef-auth-page">
      <div className="container">
        <div className="row min-vh-100 align-items-center justify-content-center py-4">
          <div className="col-lg-11">
            <div className="ef-auth-shell">
              <div className="row g-0 align-items-stretch">

                {/* Left panel */}
                <div className="col-lg-6 d-none d-lg-flex">
                  <div className="ef-auth-brand-panel">
                    <Link to="/" className="ef-auth-logo">EquiFlow</Link>
                    <div className="ef-auth-badge">Secure investor & issuer access</div>
                    <h1 className="ef-auth-brand-title">
                      Welcome back to your
                      <span> private capital workspace</span>
                    </h1>
                    <p className="ef-auth-brand-text">
                      Sign in to manage campaigns, review investments, and access a
                      premium fundraising experience built for modern equity flows.
                    </p>
                    <div className="ef-auth-brand-stats">
                      <div className="ef-auth-mini-card">
                        <div className="ef-auth-mini-value">500+</div>
                        <div className="ef-auth-mini-label">Active campaigns</div>
                      </div>
                      <div className="ef-auth-mini-card">
                        <div className="ef-auth-mini-value">$120M+</div>
                        <div className="ef-auth-mini-label">Capital facilitated</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right panel */}
                <div className="col-lg-6">
                  <div className="ef-auth-form-panel">
                    <div className="ef-auth-form-wrap">
                      <div className="d-lg-none mb-4 text-center">
                        <Link to="/" className="ef-auth-logo ef-auth-logo-mobile">EquiFlow</Link>
                      </div>

                      <div className="mb-4">
                        <p className="ef-auth-eyebrow">Sign in</p>
                        <h2 className="ef-auth-form-title">Access your account</h2>
                        <p className="ef-auth-form-subtitle">
                          Continue to your investor, issuer, or admin dashboard.
                        </p>
                      </div>

                      {error && (
                        <div className="alert ef-auth-alert mb-4" role="alert">
                          ⚠️ {error}
                        </div>
                      )}

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                          <label className="form-label ef-auth-label">Email address</label>
                          <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className={`form-control ef-auth-input ${fieldErrors.email ? 'is-invalid' : ''}`}
                          />
                          {fieldErrors.email && (
                            <div className="ef-auth-field-error">{fieldErrors.email}</div>
                          )}
                        </div>

                        <div className="mb-3">
                          <label className="form-label ef-auth-label">Password</label>
                          <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            className={`form-control ef-auth-input ${fieldErrors.password ? 'is-invalid' : ''}`}
                          />
                          {fieldErrors.password && (
                            <div className="ef-auth-field-error">{fieldErrors.password}</div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="btn ef-auth-submit-btn w-100 mt-2"
                        >
                          {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                      </form>

                      <p className="ef-auth-footer-text">
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className="ef-auth-link">Create one</Link>
                      </p>
                      <p className="ef-auth-back-home">
                        <Link to="/" className="ef-auth-link-muted">← Back to home</Link>
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}