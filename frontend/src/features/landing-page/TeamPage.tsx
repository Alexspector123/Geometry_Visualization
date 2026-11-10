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
    <div className='min-h-screen bg-zinc-950 text-zinc-100 antialiased'>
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
