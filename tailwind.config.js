/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dkm: {
          bg: "#F0F6FF",
          card: "#FFFFFF",
          blue: {
            light: "#DAE9FF",
            DEFAULT: "#0066FF",
            dark: "#0D47A1",
            hover: "#0052cc",
          },
          border: "#E2E8F0",
          text: {
            main: "#0F172A",
            muted: "#64748B",
          }
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'dkm': '0 4px 20px -2px rgba(0, 102, 255, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'dkm-hover': '0 12px 30px -4px rgba(0, 102, 255, 0.16), 0 4px 10px -2px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
