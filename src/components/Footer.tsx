interface FooterProps {
  onOpenOrderLookup: () => void;
  onOpenSizingGuide: () => void;
  onOpenBag: () => void;
}

export function Footer({
  onOpenOrderLookup,
  onOpenSizingGuide,
  onOpenBag,
}: FooterProps) {
  return (
    <footer className="bg-[#1A1918] text-[#EDE8E0] border-t border-[#2E2C2A]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#2E2C2A]">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold text-[#F7F5F2] mb-3">
              Harrow &amp; Cord
            </p>
            <p className="text-sm text-[#B8B1A6] leading-relaxed max-w-[44ch]">
              Benchmade Goodyear-welted formal shoewear crafted in Northampton. Full factory
              recrafting, cork-bed replacement, and oak-bark resoling available for every numbered
              pair.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#948D82] mb-3">Atelier</p>
            <div>
              <a href="#collection" className="text-[#D8D2C8] hover:text-white transition-colors">
                Formal Collection
              </a>
            </div>
            <div>
              <a href="#lasts" className="text-[#D8D2C8] hover:text-white transition-colors">
                Last Geometry
              </a>
            </div>
            <div>
              <a href="#craftsmanship" className="text-[#D8D2C8] hover:text-white transition-colors">
                Goodyear Construction
              </a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-xs uppercase tracking-widest text-[#948D82] mb-3">
              Client Services
            </p>
            <div>
              <button
                type="button"
                onClick={onOpenOrderLookup}
                className="text-[#D8D2C8] hover:text-white transition-colors cursor-pointer"
              >
                Order Lookup &amp; Lifecycle
              </button>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenSizingGuide}
                className="text-[#D8D2C8] hover:text-white transition-colors cursor-pointer"
              >
                UK / US / EU Sizing Matrix
              </button>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenBag}
                className="text-[#D8D2C8] hover:text-white transition-colors cursor-pointer"
              >
                Shopping Bag &amp; Checkout
              </button>
            </div>
            <p className="pt-2 text-xs text-[#948D82]">
              Complimentary insured courier on orders $450 and above.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#948D82]">
          <p>© {new Date().getFullYear()} Harrow &amp; Cord Shoemakers Ltd. Northampton &amp; London.</p>
          <p>Codes: ATELIER10 (orders $400+) · BESPOKE15 (orders $900+)</p>
        </div>
      </div>
    </footer>
  );
}
