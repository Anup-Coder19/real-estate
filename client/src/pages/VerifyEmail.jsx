import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth.js";
import * as authApi from "../api/auth.api.js";
import Button from "../components/common/Button.jsx";
import { Input, FormError } from "../components/common/Field.jsx";

const CODE_LIFETIME = 300; // seconds, same as the server
const RESEND_WAIT = 60;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function VerifyEmail() {
  const { user, verifySignup } = useAuth();
  const navigate = useNavigate();
  const email = useLocation().state?.email;
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false); // true after 5 wrong codes
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(CODE_LIFETIME);
  const [wait, setWait] = useState(RESEND_WAIT);

  useEffect(() => {
    const id = setInterval(() => {
      setLeft((s) => Math.max(s - 1, 0));
      setWait((s) => Math.max(s - 1, 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;
  if (!email) return <Navigate to="/register" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await verifySignup({ email, otp });
      toast.success(`Welcome, ${u.name.split(" ")[0]}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.status === 429) setLocked(true); // "try again after 15 minutes"
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError("");
    try {
      await authApi.resendSignupOtp({ email });
      toast.success("A new code is on its way");
      setOtp("");
      setLeft(CODE_LIFETIME);
      setWait(RESEND_WAIT);
    } catch (err) {
      setError(err.message);
      if (err.status === 429 && /wrong attempts/i.test(err.message))
        setLocked(true);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-bold">Check your email</h1>
      <p className="mt-2 text-muted">
        We sent a 6-digit code to <b>{email}</b>.
      </p>
      <form
        onSubmit={submit}
        className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6"
      >
        <Input
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          value={otp}
          disabled={locked}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          hint={
            left > 0
              ? `Code expires in ${mmss(left)}`
              : "This code has expired. Ask for a new one."
          }
        />
        <FormError message={error} />
        <Button
          type="submit"
          loading={busy}
          disabled={locked || otp.length !== 6}
          className="w-full"
        >
          Verify and continue
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={locked || wait > 0}
          onClick={resend}
        >
          {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </Button>
      </form>
      <p className="mt-4 text-center text-muted">
        Wrong email?{" "}
        <Link to="/register" className="font-semibold text-gold-deep">
          Sign up again
        </Link>
      </p>
    </div>
  );
}
