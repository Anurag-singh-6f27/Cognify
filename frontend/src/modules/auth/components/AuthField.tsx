import { useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface AuthFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "id"> {
  id: string;
  label: string;
  /** Leading icon (e.g. <Mail size={18} />) */
  icon: ReactNode;
  /** Content rendered under the input (e.g. a strength meter) */
  children?: ReactNode;
}

/**
 * Labelled input with a leading icon. When `type="password"` it adds its own
 * show/hide toggle, so pages don't need to manage that state.
 */
export default function AuthField({
  id,
  label,
  icon,
  type = "text",
  children,
  ...rest
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="auth-label">
        {label}
      </label>
      <div className="auth-input-wrap">
        <span className="auth-input-icon" aria-hidden="true">
          {icon}
        </span>
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          className="auth-input"
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="auth-input-trailing"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
