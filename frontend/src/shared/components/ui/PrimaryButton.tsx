import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import clsx from "clsx";

type PrimaryButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;

    variant?:
      | "primary"
      | "secondary"
      | "danger"
      | "outline";

    loading?: boolean;

    fullWidth?: boolean;
  };

export default function PrimaryButton({
  children,
  leftIcon,
  rightIcon,
  variant = "primary",
  loading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}: PrimaryButtonProps) {
  const variants = {
    primary:
      "bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 hover:shadow-indigo-500/40",

    secondary:
      "bg-slate-800 border border-slate-700 text-white hover:bg-slate-700",

    outline:
      "border border-slate-700 text-slate-300 hover:bg-slate-800",

    danger:
      "bg-red-600 hover:bg-red-700 text-white",
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center gap-2",
        "rounded-xl px-5 py-3 font-medium",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60",
        "transition-all duration-300",
        "hover:scale-[1.02]",
        "disabled:opacity-60 disabled:cursor-not-allowed",

        variants[variant],

        fullWidth && "w-full",

        className
      )}
    >
      {loading ? (
        <>
          <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
          Loading...
        </>
      ) : (
        <>
          {leftIcon}
          {children}
          {rightIcon}
        </>
      )}
    </button>
  );
}