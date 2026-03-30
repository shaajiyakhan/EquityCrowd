import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError, reset } from '../features/auth/authSlice';
import type { AppDispatch, RootState } from '../app/store';
import { useNavigate, Link } from 'react-router-dom';
import '../App.css';

export default function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [form, setForm] = useState({
    email: '',
    password: '',
    role: 'INVESTOR',
    fullName: '',
    companyName: '',
    contactPhone: '',
    country: '',
  });

  const [fieldErrors, setFieldErrors] = useState({
    email: '',
    password: '',
    fullName: '',
    companyName: '',
    contactPhone: '',
    country: '',
  });

  const isIssuer = form.role === 'ISSUER';

  useEffect(() => {
    dispatch(reset());
    return () => { dispatch(clearError()); };
  }, [dispatch]);

  const validate = () => {
    const errors = { email: '', password: '', fullName: '', companyName: '', contactPhone: '', country: '' };
    let valid = true;

    if (!form.fullName.trim()) { errors.fullName = 'Full name is required.'; valid = false; }

    if (!form.email) {
      errors.email = 'Email is required.'; valid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = 'Enter a valid email address.'; valid = false;
    }

    if (!form.password) {
      errors.password = 'Password is required.'; valid = false;
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'; valid = false;
    }

    if (isIssuer) {
      if (!form.companyName.trim()) { errors.companyName = 'Company name is required.'; valid = false; }
      if (!form.contactPhone.trim()) { errors.contactPhone = 'Contact phone is required.'; valid = false; }
      if (!form.country.trim()) { errors.country = 'Country is required.'; valid = false; }
    }

    setFieldErrors(errors);
    return valid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = isIssuer
      ? form
      : { email: form.email, password: form.password, role: form.role, fullName: form.fullName };

    const result = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(result)) navigate('/login');
  };

  return (
    <div className="ef-auth-page">
      <div className="container">
        <div className="row min-vh-100 align-items-center justify-content-center py-4">
          <div className="col-xl-11">
            <div className="ef-auth-shell">
              <div className="row g-0 align-items-stretch">

                {/* Left panel */}
                <div className="col-lg-5 d-none d-lg-flex">
                  <div className="ef-auth-brand-panel">
                    <Link to="/" className="ef-auth-logo">EquiFlow</Link>
                    <div className="ef-auth-badge">Join the platform</div>
                    <h1 className="ef-auth-brand-title">
                      Create your account and start
                      <span> building or investing</span>
                    </h1>
                    <p className="ef-auth-brand-text">
                      Register as an investor or issuer and access a premium platform
                      for capital raising, campaign discovery, and growth tracking.
                    </p>
                    <div className="ef-auth-role-list">
                      <div className="ef-auth-role-item">
                        <span className="ef-auth-role-dot ef-auth-role-dot-investor" />
                        Investor access
                      </div>
                      <div className="ef-auth-role-item">
                        <span className="ef-auth-role-dot ef-auth-role-dot-issuer" />
                        Issuer onboarding
                      </div>
                      <div className="ef-auth-role-item">
                        <span className="ef-auth-role-dot ef-auth-role-dot-admin" />
                        Managed platform controls
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right panel */}
                <div className="col-lg-7">
                  <div className="ef-auth-form-panel">
                    <div className="ef-auth-form-wrap ef-auth-form-wrap-wide">
                      <div className="d-lg-none mb-4 text-center">
                        <Link to="/" className="ef-auth-logo ef-auth-logo-mobile">EquiFlow</Link>
                      </div>

                      <div className="mb-4">
                        <p className="ef-auth-eyebrow">Create account</p>
                        <h2 className="ef-auth-form-title">Join EquiFlow</h2>
                        <p className="ef-auth-form-subtitle">
                          Set up your account and choose the role that fits you best.
                        </p>
                      </div>

                      {error && (
                        <div className="alert ef-auth-alert mb-4" role="alert">
                          ⚠️ {error}
                        </div>
                      )}

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="row g-3">
                          <div className="col-12">
                            <label className="form-label ef-auth-label">Full name</label>
                            <input
                              type="text"
                              name="fullName"
                              value={form.fullName}
                              onChange={handleChange}
                              placeholder="John Doe"
                              className={`form-control ef-auth-input ${fieldErrors.fullName ? 'is-invalid' : ''}`}
                            />
                            {fieldErrors.fullName && (
                              <div className="ef-auth-field-error">{fieldErrors.fullName}</div>
                            )}
                          </div>

                          <div className="col-12">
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

                          <div className="col-12">
                            <label className="form-label ef-auth-label">Password</label>
                            <input
                              type="password"
                              name="password"
                              value={form.password}
                              onChange={handleChange}
                              placeholder="Minimum 8 characters"
                              className={`form-control ef-auth-input ${fieldErrors.password ? 'is-invalid' : ''}`}
                            />
                            {fieldErrors.password && (
                              <div className="ef-auth-field-error">{fieldErrors.password}</div>
                            )}
                          </div>

                          <div className="col-12">
                            <label className="form-label ef-auth-label">I am registering as</label>
                            <select
                              name="role"
                              value={form.role}
                              onChange={handleChange}
                              className="form-select ef-auth-input"
                            >
                              <option value="INVESTOR">Investor</option>
                              <option value="ISSUER">Issuer (Entrepreneur)</option>
                            </select>
                          </div>
                        </div>

                        {isIssuer && (
                          <div className="ef-auth-issuer-block mt-4">
                            <div className="ef-auth-section-divider">Company details</div>
                            <div className="row g-3">
                              <div className="col-md-6">
                                <label className="form-label ef-auth-label">Company name</label>
                                <input
                                  type="text"
                                  name="companyName"
                                  value={form.companyName}
                                  onChange={handleChange}
                                  placeholder="Acme Pvt. Ltd."
                                  className={`form-control ef-auth-input ${fieldErrors.companyName ? 'is-invalid' : ''}`}
                                />
                                {fieldErrors.companyName && (
                                  <div className="ef-auth-field-error">{fieldErrors.companyName}</div>
                                )}
                              </div>

                              <div className="col-md-6">
                                <label className="form-label ef-auth-label">Contact phone</label>
                                <input
                                  type="tel"
                                  name="contactPhone"
                                  value={form.contactPhone}
                                  onChange={handleChange}
                                  placeholder="+91 98765 43210"
                                  className={`form-control ef-auth-input ${fieldErrors.contactPhone ? 'is-invalid' : ''}`}
                                />
                                {fieldErrors.contactPhone && (
                                  <div className="ef-auth-field-error">{fieldErrors.contactPhone}</div>
                                )}
                              </div>

                              <div className="col-12">
                                <label className="form-label ef-auth-label">Country</label>
                                <input
                                  type="text"
                                  name="country"
                                  value={form.country}
                                  onChange={handleChange}
                                  placeholder="India"
                                  className={`form-control ef-auth-input ${fieldErrors.country ? 'is-invalid' : ''}`}
                                />
                                {fieldErrors.country && (
                                  <div className="ef-auth-field-error">{fieldErrors.country}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={loading}
                          className="btn ef-auth-submit-btn w-100 mt-4"
                        >
                          {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                      </form>

                      <p className="ef-auth-footer-text">
                        Already have an account?{' '}
                        <Link to="/login" className="ef-auth-link">Sign in</Link>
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