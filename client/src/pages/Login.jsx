import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth.js";
import Button from "../components/common/Button.jsx";
import * as authApi from "../api/auth.api.js";
import { Input, PasswordInput, FormError } from '../components/common/Field.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login(form);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
      navigate(from, { replace: true });
    } catch (err) {
      if (
        err.status === 403 &&
        err.errors?.[0]?.code === "EMAIL_NOT_VERIFIED"
      ) {
        const email = form.email.trim().toLowerCase();
        await authApi.resendSignupOtp({ email }).catch(() => {}); // ignore the 60-second wait message
        toast("Please verify your email first");
        navigate("/verify-email", { state: { email } });
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
        <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="mt-6 text-3xl font-bold">Log in</h1>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
        <Input label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <PasswordInput label="Password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <FormError message={error} />
        <Button type="submit" loading={busy} className="w-full">Log in</Button>
      </form>
      <p className="mt-4 text-center">
        <Link to="/forgot-password" className="font-semibold text-gold-deep">Forgot password?</Link>
      </p>
      <p className="mt-2 text-center text-muted">
        No account yet? <Link to="/register" className="font-semibold text-gold-deep">Sign up</Link>
      </p>
    </div>
  );
}
