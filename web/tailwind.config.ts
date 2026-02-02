import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary-bg': 'var(--primary-bg)',
        'primary-text': 'var(--primary-text)',
      },
      fontFamily: {
        'sans': ['var(--font-style)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
