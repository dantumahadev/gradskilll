/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "#030303", // Matte Black Background
        foreground: "#f3f4f6",
        primary: {
          DEFAULT: "#8b5cf6", // Purple Neon Accent
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#ec4899", // Pink Glow Accent
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#06b6d4", // Cyan Highlights
          foreground: "#000000",
        },
        muted: {
          DEFAULT: "#1f2937",
          foreground: "#9ca3af",
        },
        card: {
          DEFAULT: "rgba(10, 10, 15, 0.7)", // Glassmorphism panels
          foreground: "#f3f4f6",
        },
      },
      borderRadius: {
        lg: "28px", // Rounded 28px cards as per UI spec
        md: "20px",
        sm: "12px",
      },
      boxShadow: {
        neon: "0 0 15px rgba(139, 92, 246, 0.4)",
        cyan: "0 0 15px rgba(6, 182, 212, 0.4)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      backgroundImage: {
        "grid-pattern": "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
        "dot-texture": "radial-gradient(rgba(139, 92, 246, 0.15) 1px, transparent 0)",
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-glow": "pulse-glow 3s infinite ease-in-out",
        "float": "float 6s infinite ease-in-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: 0.4, transform: "scale(1)" },
          "50%": { opacity: 0.8, transform: "scale(1.05)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-15px)" },
        },
      },
    },
  },
  plugins: [],
};
