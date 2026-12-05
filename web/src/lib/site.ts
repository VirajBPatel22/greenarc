import type { FooterLinkGroup } from '@/components/footer';

export const brandName = 'GreenArc';

export interface NavLink {
  label: string;
  href: string;
}

const DASHBOARD = (import.meta.env.VITE_DASHBOARD_URL as string | undefined) ?? '';

export const DASHBOARD_URL = `${DASHBOARD}/dashboard`;
export const PLANT_FLOW_URL = `${DASHBOARD}/plant-flow`;

/** Primary navigation, shared by the header and any future menu. */
export const siteNav: NavLink[] = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'The Engine', href: '#features' },
  { label: 'The Market', href: '#market' },
  { label: 'Team', href: '#team' },
];

/** Footer navigation. */
export const footerLinkGroups: FooterLinkGroup[] = [
  {
    title: 'PRODUCT',
    links: [
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'Features', href: '#features' },
      { label: 'Engine', href: '#features' },
      { label: 'Launch Dashboard', href: DASHBOARD_URL },
    ],
  },
  {
    title: 'MARKET',
    links: [
      { label: 'India SMEs', href: '#market' },
      { label: 'GEDA Alignment', href: '#team' },
      { label: 'ADEETIE Scheme', href: '#team' },
      { label: 'CCTS Offsets', href: '#team' },
    ],
  },
  {
    title: 'SOLUTIONS',
    links: [
      { label: 'Foundry', href: '#' },
      { label: 'Ceramics', href: '#' },
      { label: 'Textiles', href: '#' },
      { label: 'Chemicals', href: '#' },
    ],
  },
  {
    title: 'TEAM FOXBAT',
    links: [
      { label: 'Virajkumar Patel', href: '#' },
      { label: 'Krushna Parmar', href: '#' },
      { label: 'Neel Prajapati', href: '#' },
      { label: 'GitHub Repo', href: 'https://github.com/VirajBPatel22/greenarc' },
    ],
  },
];
