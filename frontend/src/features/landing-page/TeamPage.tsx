import { Navbar } from '@/components/common';
import ScrollReveal from '@/components/common/ScrollReveal';
import {
  CallToActionSection,
  FeaturesSection,
  Footer,
  HeroSection,
  HowItWorksSection,
  InputModalitiesSection,
  PresetGallery,
} from '@/components/landing';
import PageTransition from '@/components/page/PageTransition';

export default function TeamPage() {
  return (
    <div className='bg-background text-foreground min-h-screen antialiased'>
      <Navbar />
      <PageTransition>
        <main>
          <ScrollReveal>
            <HeroSection />
          </ScrollReveal>
          <ScrollReveal>
            <PresetGallery />
          </ScrollReveal>
          <ScrollReveal>
            <InputModalitiesSection />
          </ScrollReveal>
          <ScrollReveal>
            <FeaturesSection />
          </ScrollReveal>
          <ScrollReveal>
            <HowItWorksSection />
          </ScrollReveal>
          <ScrollReveal>
            <CallToActionSection />
          </ScrollReveal>
        </main>
      </PageTransition>
      <Footer />
    </div>
  );
}
