import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gsap, prefersReducedMotion } from '../motion';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/';
  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const root = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(root.current, { y: 40, opacity: 0, scale: 0.96, duration: 0.7, ease: 'power3.out' });
      gsap.from('.auth-item', { y: 16, opacity: 0, duration: 0.5, stagger: 0.08, delay: 0.25, ease: 'power2.out' });
    }, root);
    return () => ctx.revert();
  }, []);

  const validate = () => {
    const e = {};
    if (isSignup && values.username.trim().length < 3) e.username = 'Username must be at least 3 characters';
    if (!EMAIL_RE.test(values.email)) e.email = 'Enter a valid email address';
    if (values.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setServerError('');
    try {
      await (isSignup ? signup(values) : login({ email: values.email, password: values.password }));
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const bind = (name) => ({
    id: name, name, className: 'field', value: values[name],
    onChange: (ev) => setValues({ ...values, [name]: ev.target.value }),
  });
  const Err = ({ name }) => errors[name] ? <p className="mt-1 text-xs text-red-700">{errors[name]}</p> : null;

  return (
    <div ref={root} className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-xl shadow-ink/5 sm:p-8">
      <h1 className="auth-item font-display text-3xl font-extrabold">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {isSignup && (
          <div className="auth-item">
            <label htmlFor="username" className="mb-1 block text-sm font-medium">Username</label>
            <input {...bind('username')} autoComplete="username" /><Err name="username" />
          </div>
        )}
        <div className="auth-item">
          <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
          <input {...bind('email')} type="email" autoComplete="email" /><Err name="email" />
        </div>
        <div className="auth-item">
          <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
          <input {...bind('password')} type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'} /><Err name="password" />
        </div>
        {serverError && <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{serverError}</p>}
        <button className="auth-item btn-primary w-full" disabled={busy}>
          {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm">
        {isSignup ? 'Already have an account?' : 'New here?'}{' '}
        <Link className="font-semibold underline" to={isSignup ? '/login' : '/signup'}>
          {isSignup ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
  );
}
