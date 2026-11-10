import { Navbar } from '@/components/common';
import {
  CallToActionSection,
  FeaturesSection,
  Footer,
  HeroSection,
  HowItWorksSection,
  InputModalitiesSection,
  PresetGallery,
} from '@/components/landing';

export default function TeamPage() {
  return (
    <div className='bg-background text-foreground min-h-screen antialiased'>
      <Navbar />
      <main>
        <HeroSection />
        <PresetGallery />
        <InputModalitiesSection />
        <FeaturesSection />
        <HowItWorksSection />
        <CallToActionSection />
      </main>
      <Footer />
    </div>
  );
}
