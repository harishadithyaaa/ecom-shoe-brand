import { useEffect } from 'react';
import { X } from 'lucide-react';

interface SizingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SIZE_CONVERSION_ROWS = [
  { uk: '6.0', us: '7.0', eu: '40', mm: '250' },
  { uk: '6.5', us: '7.5', eu: '40.5', mm: '254' },
  { uk: '7.0', us: '8.0', eu: '41', mm: '258' },
  { uk: '7.5', us: '8.5', eu: '41.5', mm: '262' },
  { uk: '8.0', us: '9.0', eu: '42', mm: '267' },
  { uk: '8.5', us: '9.5', eu: '42.5', mm: '271' },
  { uk: '9.0', us: '10.0', eu: '43', mm: '275' },
  { uk: '9.5', us: '10.5', eu: '43.5', mm: '279' },
  { uk: '10.0', us: '11.0', eu: '44', mm: '284' },
  { uk: '10.5', us: '11.5', eu: '44.5', mm: '288' },
  { uk: '11.0', us: '12.0', eu: '45', mm: '292' },
  { uk: '12.0', us: '13.0', eu: '46', mm: '300' },
] as const;

export function SizingGuideModal({ isOpen, onClose }: SizingGuideModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sizing-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#F7F5F2] border border-[#DED8CE] rounded-sm w-full max-w-[680px] max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E2DDD5] flex items-center justify-between">
          <h2 id="sizing-guide-title" className="font-display text-2xl font-semibold text-[#1A1918]">
            Last &amp; Sizing Conversion Matrix
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sizing matrix"
            className="p-2 text-[#4A4640] hover:text-[#1A1918] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-[#4A4640] leading-relaxed">
            Harrow &amp; Cord footwear is lasted to British (UK) sizing. Measure standing foot
            length from heel to longest toe in millimeters while wearing dress hose. Standard E
            fitting corresponds to a classic medium D/E international dress width.
          </p>

          <div className="overflow-x-auto bg-[#FFFFFF] border border-[#DED8CE] rounded-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2DDD5] bg-[#EFECE6] text-[#4A4640]">
                  <th className="py-2.5 px-4 font-medium">UK Size</th>
                  <th className="py-2.5 px-4 font-medium">US Men&apos;s</th>
                  <th className="py-2.5 px-4 font-medium">EU</th>
                  <th className="py-2.5 px-4 font-medium">Foot Length (mm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] font-mono-tabular text-[#1A1918]">
                {SIZE_CONVERSION_ROWS.map((row) => (
                  <tr key={row.uk}>
                    <td className="py-2.5 px-4 font-medium">{row.uk}</td>
                    <td className="py-2.5 px-4">{row.us}</td>
                    <td className="py-2.5 px-4">{row.eu}</td>
                    <td className="py-2.5 px-4">{row.mm} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[#FFFFFF] border border-[#DED8CE] rounded-sm p-4">
            <div>
              <p className="font-semibold text-[#1A1918]">D (Narrow)</p>
              <p className="text-[#5B564E] mt-1">Low-volume instep and slender heel cup.</p>
            </div>
            <div>
              <p className="font-semibold text-[#1A1918]">E (Standard)</p>
              <p className="text-[#5B564E] mt-1">Signature Northampton house proportion.</p>
            </div>
            <div>
              <p className="font-semibold text-[#1A1918]">F (Wide)</p>
              <p className="text-[#5B564E] mt-1">Generous forefoot girth and higher vamp.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
