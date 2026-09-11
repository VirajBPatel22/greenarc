import animate from "tailwindcss-animate";

/** @type {import("tailwindcss").Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        neutral: {
        '50': '#F8FAFB',
        '100': '#F6F8FA',
        '200': '#ECEFF3',
        '300': '#DFE1E7',
        '400': '#C1C7D0',
        '500': '#A4ACB9',
        '600': '#818898',
        '700': '#666D80',
        '800': '#36394A',
        '900': '#272835',
        '950': '#1A1B25',
        '1000': '#0D0D12',
        },
        brand: {
        '50': '#EFF4FF',
        '100': '#D5E3FD',
        '200': '#ABC6FC',
        '300': '#81AAFA',
        '400': '#578DF9',
        '500': '#2D71F7',
        '600': '#2B6BE2',
          DEFAULT: '#2D71F7',
        },
        gray2: {
        '100': '#E7E7E7',
        '200': '#D5D5D5',
        '300': '#ABABAB',
        '400': '#808081',
        '500': '#565657',
        '600': '#2C2C2D',
        },
        success: {
        '50': '#EFFEFA',
        '100': '#DDF3EF',
        '200': '#9EE1D4',
        '500': '#40C4AA',
        '700': '#28806F',
        '900': '#184E44',
          DEFAULT: '#40C4AA',
        },
        danger: {
        '50': '#FFF0F3',
        '100': '#FADBE1',
        '200': '#ED8296',
        '500': '#DF1C41',
        '700': '#96132C',
        '900': '#710E21',
          DEFAULT: '#DF1C41',
        },
        warning: {
        '50': '#FFF6E0',
        '100': '#FAEDCC',
        '200': '#FCDA83',
        '500': '#FFBE4C',
        '700': '#966422',
        '900': '#5C3D1F',
          DEFAULT: '#FFBE4C',
        },
        info: {
        '50': '#F0FBFF',
        '100': '#D1F0FA',
        '200': '#7EDDF1',
        '500': '#33CFFF',
        '700': '#116B97',
        '900': '#0C4E6E',
          DEFAULT: '#33CFFF',
        },
        // ── carbon semantics: leak severity (remapped from the kit's status ramp)
        leak: {
          none:     '#40C4AA',
          low:      '#33CFFF',
          moderate: '#FCDA83',
          high:     '#FFBE4C',
          critical: '#DF1C41',
        },
        // ── chrome roles, measured off the Dashboard frames
        //
        // The design-guide page and the screens do not fully agree. `tint`,
        // `ink` and `muted` are set on the screens but are absent from the
        // guide's palette — the guide's darkest neutral is #0D0D12, while the
        // screens set type in pure black. Where the two do agree, the mapping
        // is noted so a change to the guide is traceable here.
        ui: {
          page:   '#F6F8FA',   // neutral-100 — the page behind the cards
          card:   '#FFFFFF',
          tint:   '#F4F7FF',   // facility control — not in the guide
          key:    '#F8FAFB',   // neutral-50 — keycap
          line:   '#DFE1E7',   // neutral-300 — every 1px border
          hair:   '#ECEFF3',   // neutral-200 — separators
          ink:    '#000000',   // not in the guide
          muted:  '#6F6F6F',   // not in the guide
          soft:   '#666D80',   // neutral-700
          faint:  '#A4ACB9',   // neutral-500
          accent: '#2B6BE2',   // brand-600
          alert:  '#DF1C41',   // danger-500
          avatar: '#C6EDE5',   // the kit's avatar ground
        },
        // shadcn surface roles, driven by the CSS variables in tokens.css
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        success: { DEFAULT: "hsl(var(--success))", foreground: "hsl(var(--success-foreground))" },
        warning: { DEFAULT: "hsl(var(--warning))", foreground: "hsl(var(--warning-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
      },
      fontFamily: {
        // Inter, because that is what the source file sets. Plus Jakarta Sans
        // was configured here for a while and never loaded, so every label in
        // the app silently rendered in the system font.
        sans:    ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body:    ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs:   ['12px', { lineHeight: '18px' }],
        sm:   ['14px', { lineHeight: '17.6px', fontWeight: '700' }],
        base: ['16px', { lineHeight: '20.2px' }],
        lg:   ['18px', { lineHeight: '28px' }],
        h4:   ['24px', { lineHeight: '28px' }],
        h3:   ['36px', { lineHeight: '45.4px', letterSpacing: '-0.72px' }],
        h2:   ['50px', { lineHeight: '60.5px', letterSpacing: '-0.5px' }],
        h1:   ['72px', { lineHeight: '90px',   letterSpacing: '-1.44px' }],

        // ── screen scale
        //
        // The scale above is the design guide's Typography page. The dashboard
        // frames use a different one, in Inter, and these are those. A
        // component reproducing a screen uses `ui-*`; nothing else should.
        'ui-note':  ['12px', { lineHeight: '19px' }],
        'ui-body':  ['14px', { lineHeight: '22px' }],
        'ui-key':   ['14px', { lineHeight: '17px', letterSpacing: '0.28px' }],
        'ui-label': ['16px', { lineHeight: '26px' }],
        'ui-title': ['16px', { lineHeight: '26px', letterSpacing: '-0.32px' }],
        'ui-head':  ['18px', { lineHeight: '25px' }],
      },

      // ── structural dimensions, from the Dashboard frames
      //
      // Drives width, height, padding and gap alike, so a component never
      // spells one of these out. Row heights and icon sizes stay in `nav.ts`
      // because they vary per item; these do not.
      spacing: {
        rail:        '261px',   // sidebar
        'rail-flat':  '72px',   // sidebar, collapsed — ours, not the file's
        'rail-in':   '237px',   // sidebar content
        promo:       '236px',   // the card in the sidebar
        topbar:       '52px',
        control:      '48px',   // topbar control height
        search:      '308px',
        facility:    '128px',
        heading:     '231px',   // topbar title column
        gutter:       '19px',   // page inset, top and right
        'gutter-b':   '17px',
        logo:         '42px',   // wordmark icon box
        mark:         '38px',   // the mark inside it
        'promo-h':   '180px',
        'rail-bar':    '3px',   // active-row rail
        'search-min':'156px',   // search field, fully compressed, keycaps intact
        menu:        '260px',   // dropdown
        panel:       '340px',   // findings popover
      },

      borderRadius: {
        card: '24px',
        tile: '7px',    // the icon tile in the sidebar card
        pill: '999px',
      },

      // The kit's calls to action are a vertical gradient with a gradient
      // border. Both layers live here so no component spells out a colour;
      // painting them together needs `bg-origin-border` and a two-value
      // `background-clip`, which is why the pair is one token.
      backgroundImage: {
        cta: 'linear-gradient(180deg, #2B6BE2 0%, #5589E8 100%), ' +
             'linear-gradient(180deg, #80A6EE 0%, #2B6BE2 100%)',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(16 24 40 / 0.05)',
        sm: '0 1px 3px 0 rgb(16 24 40 / 0.10), 0 1px 2px 0 rgb(16 24 40 / 0.06)',
        md: '0 4px 8px -2px rgb(16 24 40 / 0.10), 0 2px 4px -2px rgb(16 24 40 / 0.06)',
        lg: '0 12px 16px -4px rgb(16 24 40 / 0.08), 0 4px 6px -2px rgb(16 24 40 / 0.03)',
        xl: '0 20px 24px -4px rgb(16 24 40 / 0.08), 0 8px 8px -4px rgb(16 24 40 / 0.03)',
        '2xl': '0 24px 48px -12px rgb(16 24 40 / 0.18)',
        '3xl': '0 32px 64px -12px rgb(16 24 40 / 0.14)',
      },
    },
  },
  plugins: [animate],
};
