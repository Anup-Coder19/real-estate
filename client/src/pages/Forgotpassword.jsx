import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import Button from '../components/common/Button.jsx';
import { Input } from '../components/common/Field.jsx';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const clean = email.trim().toLowerCase();
      await authApi.forgotPassword({ email: clean });
      toast.success('If that email is registered, a code is on its way');
      navigate('/reset-password', { state: { email: clean } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-bold">Forgot your password?</h1>
      <p className="mt-2 text-muted">Enter your email and we will send you a 6-digit code.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
        {error && <p className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
        <Input label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" loading={busy} className="w-full">Send code</Button>
      </form>
      <p className="mt-4 text-center text-muted">
        Remembered it? <Link to="/login" className="font-semibold text-gold-deep">Log in</Link>
      </p>
    </div>
  );
}