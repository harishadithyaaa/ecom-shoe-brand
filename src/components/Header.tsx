interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenOrderLookup: () => void;
}

export function Header({
  bagCount,
  onOpenBag,
  onOpenOrderLookup,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F7F5F2]/95 backdrop-blur-sm border-b border-[#E2DDD5]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-tight text-[#1A1918] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B2420]"
        >
          Harrow &amp; Cord
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4A4640]"
        >
          <a
            href="#collection"
            className="hover:text-[#1A1918] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Collection
          </a>
          <a
            href="#lasts"
            className="hover:text-[#1A1918] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Lasts
          </a>
          <a
            href="#craftsmanship"
            className="hover:text-[#1A1918] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Craftsmanship
          </a>
          <button
            type="button"
            onClick={onOpenOrderLookup}
            className="hover:text-[#1A1918] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order Lookup
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="px-5 py-2.5 bg-[#1A1918] text-[#F7F5F2] text-xs font-medium tracking-wide rounded-sm hover:bg-[#312F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B2420]"
          >
            Bag (<span className="font-mono-tabular">{bagCount}</span>)
          </button>
        </div>
      </div>
    </header>
  );
}
