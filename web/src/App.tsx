import Hero22 from './components/hero/index';
import Features4 from './components/features/index';
import Bento2 from './components/bento/index';
import { Footer29 } from './components/footer/index';
import LogoIcon from './assets/logo-icon';

export default function App() {
  return (
    <>
      <Hero22
        brandName="GreenArc"
        navLinks={[
          { label: 'How It Works', href: '#how-it-works' },
          { label: 'Features', href: '#features' },
        ]}
        headingLine1="Your Factory Is Leaking"
        headingLine2Prefix="Carbon."
        headingHighlight="We Find It."
        description="GreenArc identifies exactly where energy and money leak through the cracks — using only your utility bills. No sensors. No IoT. Just answers."
        primaryCtaLabel="Get Free Audit"
        primaryCtaHref="#get-access"
        secondaryCtaLabel="See How It Works"
        secondaryCtaHref="#how-it-works"
        loginLabel="Log in"
        loginHref="#"
        signupLabel="Get Early Access"
        signupHref="#get-access"
        features={[
          { title: 'Zero Sensors', description: 'Bills only', icon: 'audio' },
          { title: 'RAG-Cited', description: 'Every claim sourced', icon: 'shield' },
          { title: 'GEDA-Aligned', description: 'Audit-grade format', icon: 'globe' },
        ]}
      />

      <div id="features">
        <Features4 />
      </div>

      <div id="how-it-works">
        <Bento2 />
      </div>

      <Footer29
        logo={<LogoIcon className="h-6 w-6 text-[#5F7C65]" />}
        brandName="GreenArc"
        newsletterPlaceholder="your@factory.com"
        newsletterButtonText="Subscribe"
        backgroundImage="https://assets.watermelon.sh/bg-footer-29.avif"
        linkGroups={[
          {
            title: 'PRODUCT',
            links: [
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Features', href: '#features' },
              { label: 'Engine', href: '#features' },
              { label: 'Get Early Access', href: '#get-access' },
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
              { label: 'GitHub Repo', href: '#' },
            ],
          },
        ]}
      />
    </>
  );
}
