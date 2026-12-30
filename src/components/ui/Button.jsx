import { Loader2 } from "lucide-react";

const variants = {
  primary: "bg-brand-blue hover:bg-[#0393d6] text-white",
  teal: "bg-gradient-teal hover:opacity-90 text-white",
  danger: "bg-brand-danger hover:bg-[#d93a2e] text-white",
  outline: "border border-dash-border text-text-primary hover:bg-dash-card",
  ghost: "text-text-secondary hover:text-white",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

export default function Button(props) {
  const {
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    children,
    className = "",
    type = "button",
    ...rest
  } = props;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
