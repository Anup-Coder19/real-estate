import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth.js";
import Button from "../components/common/Button.jsx";
import * as authApi from "../api/auth.api.js";
import { Input, PasswordInput, FormError } from '../components/common/Field.jsx';

export default function Login() {
  const { user, login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState(""); // filled when the admin must enter a code
  const [otp, setOtp] = useState("");

  if (user) return <Navigate to={from} replace />;

  const welcome = (u) => {
    toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
    navigate(from, { replace: true });
  };

  const submitCode = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      welcome(await verifyTwoFactor({ challenge, otp }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const back = () => {
    setChallenge("");
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await login(form);
      if (result.twoFactorRequired) {
        setChallenge(result.challenge);
        setOtp("");
        toast.success("Check your email for the code");
        return;
      }
      welcome(result);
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

  if (challenge) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="mt-6 text-3xl font-bold">Admin verification</h1>
        <p className="mt-2 text-muted">Enter the 6-digit code we sent to <b>{form.email}</b>. It lasts 5 minutes.</p>
        <form onSubmit={submitCode} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
          <Input label="Login code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
          <FormError message={error} />
          <Button type="submit" loading={busy} disabled={otp.length !== 6} className="w-full">Verify and log in</Button>
          <Button type="button" variant="secondary" className="w-full" onClick={back}>Back to log in</Button>
        </form>
      </div>
    );
  }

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
        <Link to="/forgot-password" className="font-semibold text-gold-text">Forgot password?</Link>
      </p>
      <p className="mt-2 text-center text-muted">
        No account yet? <Link to="/register" className="font-semibold text-gold-text">Sign up</Link>
      </p>
    </div>
  );
}
