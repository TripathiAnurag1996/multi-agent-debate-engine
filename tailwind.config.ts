import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ─── BASE BACKGROUNDS ───────────────────────────────
        'base-black':  '#0A0A0B',   // True obsidian
        'base-dark':   '#0E0E10',   // Warmer dark sections
        'surface-1':   '#1A1A1E',   // Primary cards (warm charcoal)
        'surface-2':   '#1F1F24',   // Elevated cards
        'surface-3':   '#2A2A30',   // Hover states, inputs
        'surface-4':   '#38383F',   // Borders, dividers

        // ─── TEXT (warm whites, not cold) ───────────────────
        'text-primary':   '#F0EDE8', // Warm white
        'text-secondary': '#9A9590', // Warm grey
        'text-tertiary':  '#5A5550', // Muted warm
        'text-inverse':   '#0A0A0B',

        // ─── BRAND ACCENT: GOLD (replaces purple) ───────────
        'brand-gold':        '#E8B84B', // Signature gold
        'brand-gold-light':  '#F0C965', // Hover
        'brand-gold-dark':   '#C49A35', // Pressed
        'brand-gold-muted':  '#E8B84B1A', // Subtle bg tint

        // ─── SECONDARY ACCENT: TEAL (replaces cyan) ─────────
        'brand-teal':        '#4ECDC4', // Sophisticated teal
        'brand-teal-light':  '#6ED9D1', // Hover
        'brand-teal-dark':   '#3BA8A0', // Pressed
        'brand-teal-muted':  '#4ECDC41A',

        // ─── AGENT COLORS (all refreshed) ───────────────────
        // Creator — calm slate purple (creativity without chaos)
        'agent-creator':     '#7B68EE',
        'agent-creator-bg':  '#16152A',
        'agent-creator-dim': '#7B68EE1A',

        // Critic — signature gold (authority, precision)
        'agent-critic':      '#E8B84B',
        'agent-critic-bg':   '#1C1800',
        'agent-critic-dim':  '#E8B84B1A',

        // Engagement — teal (connection, energy)
        'agent-engagement':     '#4ECDC4',
        'agent-engagement-bg':  '#0A1E1D',
        'agent-engagement-dim': '#4ECDC41A',

        // Guardian — sage green (trust, protection)
        'agent-guardian':     '#95E1A3',
        'agent-guardian-bg':  '#0D1F10',
        'agent-guardian-dim': '#95E1A31A',

        // Brand Voice — warm amber (authenticity, warmth)
        'agent-brandvoice':     '#F4A261',
        'agent-brandvoice-bg':  '#1F1208',
        'agent-brandvoice-dim': '#F4A2611A',

        // ─── SEMANTIC ────────────────────────────────────────
        'success':    '#95E1A3',
        'success-bg': '#0D1F10',
        'warning':    '#E8B84B',
        'warning-bg': '#1C1800',
        'error':      '#E07060',
        'error-bg':   '#1E0C08',
        'info':       '#7B68EE',
        'info-bg':    '#16152A',

        // ─── VOTE STATES ─────────────────────────────────────
        'vote-approve':  '#95E1A3', // Sage green
        'vote-counter':  '#E07060', // Warm red
        'vote-pending':  '#5A5550', // Muted
      },
      fontFamily: {
        display: ["var(--font-clash)", "Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        'card':     '0 1px 3px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.4)',
        'elevated': '0 4px 16px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)',
        'modal':    '0 25px 50px rgba(0,0,0,0.8), 0 10px 20px rgba(0,0,0,0.5)',

        // Gold glow system (replaces purple glows)
        'glow-gold': '0 0 20px rgba(232,184,75,0.25), 0 0 40px rgba(232,184,75,0.1)',
        'glow-teal': '0 0 20px rgba(78,205,196,0.25), 0 0 40px rgba(78,205,196,0.1)',

        // Agent-specific glows
        'glow-agent-creator':    '0 0 16px rgba(123,104,238,0.2)',
        'glow-agent-critic':     '0 0 16px rgba(232,184,75,0.2)',
        'glow-agent-engagement': '0 0 16px rgba(78,205,196,0.2)',
        'glow-agent-guardian':   '0 0 16px rgba(149,225,163,0.2)',
        'glow-agent-brandvoice': '0 0 16px rgba(244,162,97,0.2)',

        // Inner glow for active cards
        'inner-gold': 'inset 0 1px 0 rgba(232,184,75,0.1)',
        'inner-teal': 'inset 0 1px 0 rgba(78,205,196,0.08)',
      },
      borderRadius: {
        "xs": "0.25rem",
        "sm": "0.375rem",
        "md": "0.5rem",
        "lg": "0.75rem",
        "xl": "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
