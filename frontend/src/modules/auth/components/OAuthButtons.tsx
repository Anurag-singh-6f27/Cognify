import { startOAuthLogin } from "../services/auth.service";

interface OAuthButtonsProps {
  // Only meaningful on the Register page's role toggle — Login has no role to pass.
  role?: "STUDENT" | "TEACHER";
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20.4H24v7.2h11.3c-1.6 4.6-6 7.9-11.3 7.9-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.1-5.1C33.8 6.1 29.2 4.2 24 4.2 12.9 4.2 4 13.1 4 24.2s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.7z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6 4.4C13.9 15.9 18.6 12.9 24 12.9c3.1 0 5.8 1.2 7.9 3.1l5.1-5.1C33.8 6.9 29.2 5 24 5c-7.6 0-14.1 4.3-17.7 10.6z"
      />
      <path
        fill="#4CAF50"
        d="M24 44.2c5.1 0 9.7-1.9 13.2-5.1l-6.1-5.2c-2 1.4-4.6 2.3-7.1 2.3-5.3 0-9.7-3.4-11.3-8.1l-6.1 4.7C10 39.7 16.5 44.2 24 44.2z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20.4H24v7.2h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.1 5.2c-.4.4 6.5-4.7 6.5-14.4 0-1.2-.1-2.4-.4-3.9z"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.38 7.86 10.9.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export default function OAuthButtons({ role }: OAuthButtonsProps) {
  return (
    <div>
      <div className="auth-divider">or continue with</div>

      <div className="auth-oauth-grid">
        <button
          type="button"
          onClick={() => startOAuthLogin("google", role)}
          className="auth-btn-oauth"
        >
          <GoogleIcon />
          Google
        </button>

        <button
          type="button"
          onClick={() => startOAuthLogin("github", role)}
          className="auth-btn-oauth"
        >
          <GithubIcon />
          GitHub
        </button>
      </div>
    </div>
  );
}
