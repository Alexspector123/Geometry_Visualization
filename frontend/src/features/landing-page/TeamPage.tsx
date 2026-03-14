import { Navbar } from '@/components/common/Navbar';
import { FeaturesSection, Footer, HeroSection, HowItWorksSection } from '@/components/landing';

export default function TeamPage() {
  return (
    <div className='min-h-screen'>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
      </main>
      <Footer />
    </div>
  );
}
