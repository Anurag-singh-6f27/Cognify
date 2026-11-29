import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { useAuthSession } from "../../../shared/hooks/useAuthSession";
import { usePageTitle } from "../../../shared/hooks/usePageTitle";
import { safeRedirect, type Role } from "../../../shared/utils/session";
import { loginUser } from "../services/auth.service";
import OAuthButtons from "../components/OAuthButtons";
import AuthField from "../components/AuthField";
import AuthAlert from "../components/AuthAlert";
import { rise } from "../components/rise";

interface LocationState {
  /** Page the visitor tried to open before being sent to sign in. */
  from?: string;
  /** Set by Register after a successful sign-up. */
  registered?: boolean;
  email?: string;
}

export default function Login() {
  usePageTitle("Sign in · Cognify");

  const navigate = useNavigate();
  const location = useLocation();
  const session = useAuthSession();
  const state = (location.state ?? {}) as LocationState;

  const [email, setEmail] = useState(state.email ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in? Go straight to the right home page for the role.
  if (session.isAuthenticated) {
    return <Navigate to={session.home} replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      // loginUser() also saves the token, role, userId and name to localStorage.
      const res = await loginUser({ email: email.trim(), password });

      const token = res.token || res.accessToken;
      const role = res.role as Role | undefined;

      if (!token || !role) {
        throw new Error("Invalid response from server");
      }

      // Back to the page they were trying to open (if it belongs to their portal), else their dashboard.
      navigate(safeRedirect(state.from, role), { replace: true });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ??
        "Couldn't sign in. Check your email and password and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="auth-rise" style={rise(0)}>
        <h1 className="auth-title">
          Welcome <span className="grad">back</span>
        </h1>
        <p className="auth-subtitle">Sign in to pick up right where you left off.</p>
      </div>

      <form onSubmit={handleLogin} className="auth-form">
        <AnimatePresence>
          {error && (
            <AuthAlert key="error" tone="error">
              {error}
            </AuthAlert>
          )}
          {state.registered && !error && (
            <AuthAlert key="registered" tone="success">
              Account created. Sign in to get started.
            </AuthAlert>
          )}
        </AnimatePresence>

        <div className="auth-rise" style={rise(1)}>
          <AuthField
            id="login-email"
            label="Email"
            type="email"
            icon={<Mail size={18} />}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="auth-rise" style={rise(2)}>
          <AuthField
            id="login-password"
            label="Password"
            type="password"
            icon={<Lock size={18} />}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <div className="auth-rise" style={rise(3)}>
          <button type="submit" disabled={loading} className="auth-btn-primary">
            {loading ? (
              <>
                <Loader2 size={18} className="auth-spin" />
                Signing in…
              </>
            ) : (
              <>
                Sign in
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="auth-rise" style={rise(4)}>
        <OAuthButtons />

        <p className="auth-switch">
          New to Cognify?{" "}
          <Link to="/register" className="auth-link">
            Create an account
          </Link>
        </p>
      </div>
    </>
  );
}
