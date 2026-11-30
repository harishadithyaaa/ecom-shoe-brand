import { ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSectionProps {
  onOpenSizingGuide: () => void;
}

export function HeroSection({ onOpenSizingGuide }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="border-b border-[#E2DDD5] bg-[#F7F5F2]"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#6B2420] font-medium mb-4">
                Northamptonshire · Goodyear Welted
              </p>
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1A1918] mb-6"
                style={{ textWrap: 'balance' }}
              >
                Benchmade formal shoewear built for decades.
              </h1>
              <p className="text-base text-[#4A4640] leading-relaxed max-w-[48ch] mb-8">
                Lasted by hand from full-grain French and German calfskin over sculpted
                beechwood forms, with oak-bark soles and storm-welted resilience.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#1A1918] text-[#F7F5F2] text-sm font-medium rounded-sm hover:bg-[#6B2420] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore the Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onOpenSizingGuide}
                  className="px-4 py-3 text-sm font-medium text-[#1A1918] underline underline-offset-4 hover:text-[#6B2420] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Last &amp; Sizing Guide
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E2DDD5] grid grid-cols-3 gap-4 text-xs text-[#4A4640]">
              <div>
                <p className="font-mono-tabular text-sm font-medium text-[#1A1918]">210+</p>
                <p className="mt-0.5">Bench operations</p>
              </div>
              <div>
                <p className="font-mono-tabular text-sm font-medium text-[#1A1918]">UK 5.5–13</p>
                <p className="mt-0.5">Three width fittings</p>
              </div>
              <div>
                <p className="font-mono-tabular text-sm font-medium text-[#1A1918]">$450+</p>
                <p className="mt-0.5">Insured free courier</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full h-full min-h-[300px] lg:min-h-[460px] overflow-hidden rounded-sm bg-[#EDE8E0]">
              <ImageWithFallback
                src="/src/assets/images/hero_atelier_showcase_1796019722437.jpg"
                alt="Hand-burnished dark espresso Oxford formal dress shoes resting on honed travertine stone beside cedar shoe trees"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
