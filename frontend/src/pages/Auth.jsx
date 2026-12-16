import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorText } from '../services/api';

// One form used by both the Login and Registration pages
export default function AuthForm({ type }) {
  const register = type === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await signIn(type, form); } catch (err) { toast(errorText(err), false); }
    setBusy(false);
  };
  const field = (name, inputType, extra) => (
    <label className="block capitalize">{name}
      <input className="input" type={inputType} required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...extra} />
    </label>
  );

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">{register ? 'Create account' : 'Login'}</h1>
        {register && field('name', 'text', { maxLength: 60 })}
        {field('email', 'email')}
        {field('password', 'password', register ? { minLength: 6, maxLength: 72 } : {})}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait...' : register ? 'Register' : 'Login'}</button>
        <Link className="block text-center text-indigo-600" to={register ? '/login' : '/register'}>{register ? 'Already registered? Login' : 'New employee? Register'}</Link>
      </form>
    </div>
  );
}
