/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0F172A',
        paper: '#FEFBF6',
        sage: '#5B8C7E',
        sagelight: '#8FB5A8',
        amber: '#E8A845',
        terracotta: '#C75D4D',
        muted: '#6B7280',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jbmono)', 'monospace'],
      },
      borderRadius: {
        soft: '1.25rem',
      },
      boxShadow: {
        card: '0 2px 20px -4px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
