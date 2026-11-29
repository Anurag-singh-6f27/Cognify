import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, Loader2 } from "lucide-react";
import { completeOAuthLogin } from "../services/auth.service";
import { usePageTitle } from "../../../shared/hooks/usePageTitle";
import AuthShell from "../components/AuthShell";

export default function OAuthCallback() {
  usePageTitle("Signing in · Cognify");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get("token");
    const role = searchParams.get("role");
    const userId = searchParams.get("userId");
    const name = searchParams.get("name");
    const oauthError = searchParams.get("error");

    if (oauthError) {
      setError(oauthError);
      const timer = setTimeout(() => navigate("/login", { replace: true }), 3500);
      return () => clearTimeout(timer);
    }

    if (!token || !role) {
      setError("Sign-in didn't complete. Please try again.");
      const timer = setTimeout(() => navigate("/login", { replace: true }), 3500);
      return () => clearTimeout(timer);
    }

    completeOAuthLogin({
      token,
      role,
      userId: userId ?? "",
      name: name ?? "",
    });

    navigate(role === "TEACHER" ? "/teacher/dashboard" : "/courses", {
      replace: true,
    });
  }, [searchParams, navigate]);

  return (
    <AuthShell showcase={false}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card"
        role={error ? "alert" : "status"}
      >
        {error ? (
          <>
            <div className="auth-card-icon">
              <AlertCircle size={28} />
            </div>
            <h1>{error}</h1>
            <p>Redirecting you back to sign in…</p>
          </>
        ) : (
          <>
            <div
              className="auth-card-icon"
              style={{ color: "var(--accent)", background: "var(--ring)" }}
            >
              <Loader2 size={28} className="auth-spin" />
            </div>
            <h1>Finishing sign-in…</h1>
            <p>Hang tight, we're getting your workspace ready.</p>
          </>
        )}
      </motion.div>
    </AuthShell>
  );
}
