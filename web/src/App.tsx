import LogoIcon from '@/assets/logo-icon';
import Bento2 from '@/components/bento';
import Features4 from '@/components/features';
import { Footer29 } from '@/components/footer';
import Hero22 from '@/components/hero';
import SiteHeader from '@/components/site-header';
import MotionProvider from '@/components/ui/motion-provider';
import { brandName, footerLinkGroups, siteNav, DASHBOARD_URL } from '@/lib/site';

export default function App() {
  return (
    <MotionProvider>
      <SiteHeader
        brandName={brandName}
        navLinks={siteNav}
        loginLabel="Log in"
        loginHref={DASHBOARD_URL}
        signupLabel="Launch Dashboard"
        signupHref={DASHBOARD_URL}
      />

      <main>
        <Hero22
          headingLine1="Your Factory Is Leaking"
          headingLine2Prefix="Carbon."
          headingHighlight="We Find It."
          description="GreenArc identifies exactly where energy and money leak through the cracks — using only your utility bills. No sensors. No IoT. Just answers."
          primaryCtaLabel="Get Free Audit"
          primaryCtaHref={DASHBOARD_URL}
          secondaryCtaLabel="See How It Works"
          secondaryCtaHref="#how-it-works"
        />

        <div className="surface-grain">
          <Features4 />
          <Bento2 />
        </div>
      </main>

      <Footer29
        logo={<LogoIcon className="h-6 w-6 text-brand" />}
        brandName={brandName}
        newsletterPlaceholder="your@factory.com"
        newsletterButtonText="Subscribe"
        linkGroups={footerLinkGroups}
      />
    </MotionProvider>
  );
}
