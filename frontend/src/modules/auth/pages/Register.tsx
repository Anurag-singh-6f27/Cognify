import { Link, Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Check,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Presentation,
  User,
} from "lucide-react";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import { usePageTitle } from "../../../shared/hooks/usePageTitle";
import { registerUser } from "../services/auth.service";
import OAuthButtons from "../components/OAuthButtons";
import AuthField from "../components/AuthField";
import AuthAlert from "../components/AuthAlert";
import { rise } from "../components/rise";
import PasswordStrength from "../components/PasswordStrength";

export default function Register() {
  usePageTitle("Create account · Cognify");

  const navigate = useNavigate();
  const session = useAuthSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Don't navigate after the component has gone away.
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    []
  );

  // Already signed in: there is nothing to register.
  if (session.isAuthenticated) {
    return <Navigate to={session.home} replace />;
  }

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !email || !password) {
      setError("Please fill in every field.");
      return;
    }

    try {
      setLoading(true);
      await registerUser({ name: name.trim(), email: email.trim(), password, role });

      setSuccess(true);
      redirectTimer.current = setTimeout(
        () =>
          navigate("/login", {
            replace: true,
            state: { registered: true, email: email.trim() },
          }),
        1200
      );
    } catch (err: any) {
      const fieldErrors = err?.response?.data;
      const message =
        typeof fieldErrors === "object" && fieldErrors?.password
          ? fieldErrors.password
          : fieldErrors?.message ?? "Registration failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="auth-rise" style={rise(0)}>
        <h1 className="auth-title">
          Create your <span className="grad">account</span>
        </h1>
        <p className="auth-subtitle">Join Cognify and start learning smarter.</p>
      </div>

      <form onSubmit={handleRegister} className="auth-form">
        <AnimatePresence>
          {error && (
            <AuthAlert key="error" tone="error">
              {error}
            </AuthAlert>
          )}
          {success && (
            <AuthAlert key="success" tone="success">
              Account created! Taking you to sign in…
            </AuthAlert>
          )}
        </AnimatePresence>

        <div className="auth-rise" style={rise(1)}>
          <span className="auth-label" id="role-label">
            I am a…
          </span>
          <div className="auth-role-grid" role="group" aria-labelledby="role-label">
            <button
              type="button"
              className="auth-role"
              aria-pressed={role === "STUDENT"}
              onClick={() => setRole("STUDENT")}
            >
              <span className="auth-role-icon">
                <GraduationCap size={18} />
              </span>
              <strong>Student</strong>
              <small>I want to learn</small>
              <Check size={18} className="auth-role-check" />
            </button>

            <button
              type="button"
              className="auth-role"
              aria-pressed={role === "TEACHER"}
              onClick={() => setRole("TEACHER")}
            >
              <span className="auth-role-icon">
                <Presentation size={18} />
              </span>
              <strong>Teacher</strong>
              <small>I want to teach</small>
              <Check size={18} className="auth-role-check" />
            </button>
          </div>
        </div>

        <div className="auth-rise" style={rise(2)}>
          <AuthField
            id="register-name"
            label="Full name"
            icon={<User size={18} />}
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div className="auth-rise" style={rise(3)}>
          <AuthField
            id="register-email"
            label="Email"
            type="email"
            icon={<Mail size={18} />}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="auth-rise" style={rise(4)}>
          <AuthField
            id="register-password"
            label="Password"
            type="password"
            icon={<Lock size={18} />}
            placeholder="8+ characters, letters & numbers"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          >
            <PasswordStrength password={password} />
          </AuthField>
        </div>

        <div className="auth-rise" style={rise(5)}>
          <button type="submit" disabled={loading} className="auth-btn-primary">
            {loading ? (
              <>
                <Loader2 size={18} className="auth-spin" />
                Creating account…
              </>
            ) : (
              <>
                Create account
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="auth-rise" style={rise(6)}>
        <OAuthButtons role={role} />
        <p
          style={{
            margin: "12px 0 0",
            textAlign: "center",
            fontSize: 12.5,
            color: "var(--faint)",
          }}
        >
          Signing up with {role === "TEACHER" ? "Teacher" : "Student"} access selected above
        </p>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}
