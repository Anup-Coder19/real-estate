import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth.js";
import Button from "../components/common/Button.jsx";
import {
  Input,
  PasswordInput,
  FormError,
} from "../components/common/Field.jsx";

const ROLES = [
  {
    value: "seeker",
    title: "I am looking",
    text: "Find a place to rent or buy",
  },
  {
    value: "landlord",
    title: "I own property",
    text: "List my rooms, flats, houses or plots",
  },
  {
    value: "agent",
    title: "I am an agent",
    text: "List properties for my clients",
  },
];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "seeker",
  });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const fieldError = (name) => errors.find((e) => e.field === name)?.message;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    try {
      const body = { ...form };
      if (!body.phone) delete body.phone;
      await register(body);
      toast.success("We sent a 6-digit code to your email");
      navigate("/verify-email", {
        state: { email: form.email.trim().toLowerCase() },
      });
    } catch (err) {
      setErrors(
        err.errors?.length
          ? err.errors
          : [{ field: "form", message: err.message }],
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <form
        onSubmit={submit}
        className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6"
      >
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">I am...</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {ROLES.map((r) => (
              <label
                key={r.value}
                className={`cursor-pointer rounded-md border p-3 text-sm ${form.role === r.value ? "border-brand bg-brand-soft" : "border-line hover:border-brand"}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={form.role === r.value}
                  onChange={set("role")}
                  className="sr-only"
                />
                <span className="block font-semibold">{r.title}</span>
                <span className="text-muted">{r.text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Input
          label="Full name"
          required
          autoComplete="name"
          value={form.name}
          onChange={set("name")}
          error={fieldError("name")}
        />
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={set("email")}
          error={fieldError("email")}
        />
        <Input
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={set("phone")}
          error={fieldError("phone")}
          hint="Shown to logged-in users on your listings"
        />
        <PasswordInput
          label="Password"
          required
          minLength={8}
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={fieldError("password")}
          hint="At least 8 characters"
        />
        <FormError message={fieldError("form")} />
        <Button type="submit" loading={busy} className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-muted">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-brand">
          Log in
        </Link>
      </p>
    </div>
  );
}
