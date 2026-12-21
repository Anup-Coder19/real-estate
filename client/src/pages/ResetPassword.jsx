import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import Button from '../components/common/Button.jsx';
import { Input } from '../components/common/Field.jsx';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: useLocation().state?.email || '', otp: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setError('The two passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await authApi.resetPassword({ email: form.email.trim().toLowerCase(), otp: form.otp, newPassword: form.newPassword });
      toast.success('Password changed. Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.errors?.[0]?.message || err.message);
      if (err.status === 429) setLocked(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      <p className="mt-2 text-muted">Enter the 6-digit code from your email. It expires in 5 minutes.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
        {error && <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        <Input label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={form.otp} disabled={locked}
          onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })} />
        <Input label="New password" type="password" required minLength={8} autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} />
        <Input label="Confirm new password" type="password" required autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        <Button type="submit" loading={busy} disabled={locked} className="w-full">Change password</Button>
      </form>
      <p className="mt-4 text-center text-muted">
        No code? <Link to="/forgot-password" className="font-semibold text-gold-deep">Send it again</Link>
      </p>
    </div>
  );
}