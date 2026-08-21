/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050508',     /* Deep space black base background */
        charcoal: '#121216',     /* Dark brushed card surface */
        crimson: {
          DEFAULT: '#D50000',    /* Core brand identity red accent */
          dark: '#4A000A',       /* Deep crimson borders and indicators */
          light: '#FF1E27',      /* Vibrant crimson glowing highlights */
        },
        lava: '#FF3D00',         /* Orange active dispatch tracking alerts */
        silver: '#E5E5E5',       /* Validation and receipt text styling */
      },
      fontFamily: {
        header: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'crimson-glow': '0 0 15px rgba(213, 0, 0, 0.45)',
        'lava-glow': '0 0 15px rgba(255, 61, 0, 0.45)',
      }
    },
  },
  plugins: [],
}
