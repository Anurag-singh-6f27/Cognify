const LABELS = ["", "Weak", "Fair", "Good", "Strong"] as const;

/**
 * Purely visual hint — it never blocks submission. The backend remains the
 * source of truth for password rules (its message is still shown on failure).
 */
function score(password: string): number {
  if (!password) return 0;
  let s = 0;
  if (password.length >= 8) s++;
  if (/[a-z]/i.test(password) && /\d/.test(password)) s++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) s++;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) s++;
  return Math.max(s, 1);
}

export default function PasswordStrength({ password }: { password: string }) {
  const level = score(password);
  if (!password) return null;

  return (
    <div className="auth-strength" data-level={level}>
      <div className="auth-strength-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <span aria-live="polite">{LABELS[level]}</span>
    </div>
  );
}
