"use client";

// src/components/common/Button.jsx
export default function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  type = "button",
}) {
  const base = "rounded px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50";
  const styles = {
    primary: "bg-green-700 text-white hover:bg-green-800",
    secondary: "border border-stone-400 bg-white text-stone-800 hover:bg-stone-100",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles[variant]}`}
    >
      {children}
    </button>
  );
}
