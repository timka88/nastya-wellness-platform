import { HeroSection } from './HeroSection';
import { AboutSection } from './AboutSection';
import { FormatsLedger } from './FormatsLedger';
import { ScheduleSection } from './ScheduleSection';
import { HolidayProjectBand } from './HolidayProjectBand';
import { FaqSection } from './FaqSection';
import { Footer } from '../layout/Footer';

export function SiteView() {
  return (
    <main className="flex-1 view-enter">
      <HeroSection />
      <AboutSection />
      <FormatsLedger />
      <ScheduleSection />
      <HolidayProjectBand />
      <FaqSection />
      <Footer />
    </main>
  );
}
