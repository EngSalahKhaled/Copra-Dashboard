/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        border: "var(--border-color)",
        input: "var(--border-color)",
        ring: "var(--border-focus)",
        background: "var(--bg-body)",
        foreground: "var(--text-main)",
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          glow: "var(--primary-glow)",
          soft: "var(--primary-soft)",
        },
        card: {
          DEFAULT: "var(--bg-card)",
          foreground: "var(--text-main)",
        },
        sidebar: {
          DEFAULT: "var(--bg-sidebar)",
          foreground: "var(--text-muted)",
        },
        status: {
          completed: {
            bg: "var(--status-completed-bg)",
            text: "var(--status-completed-text)",
          },
          pending: {
            bg: "var(--status-pending-bg)",
            text: "var(--status-pending-text)",
          },
          shipped: {
            bg: "var(--status-shipped-bg)",
            text: "var(--status-shipped-text)",
          },
          cancelled: {
            bg: "var(--status-cancelled-bg)",
            text: "var(--status-cancelled-text)",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
    },
  },
  plugins: [],
}
