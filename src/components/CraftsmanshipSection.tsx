import { useState } from 'react';
import { GOODYEAR_LAYERS, LAST_REFERENCE_SPECS } from '../data/catalog';

export function CraftsmanshipSection() {
  const [activeLayerId, setActiveLayerId] = useState<string>(GOODYEAR_LAYERS[2].id);

  const activeLayer =
    GOODYEAR_LAYERS.find((layer) => layer.id === activeLayerId) ?? GOODYEAR_LAYERS[0];

  return (
    <section className="bg-[#EFECE6] border-b border-[#E2DDD5]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-16 md:py-20 space-y-16">
        <div id="craftsmanship" className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#6B2420] font-medium mb-2">
                Structural Anatomy
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-semibold text-[#1A1918] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Goodyear-welted construction, layer by layer
              </h2>
            </div>

            <div className="bg-[#FFFFFF] border border-[#DED8CE] rounded-sm p-6 md:p-8">
              <svg
                viewBox="0 0 440 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto"
                role="img"
                aria-label="Interactive Goodyear-welted formal shoe cross-section diagram"
              >
                {/* Upper Calfskin */}
                <path
                  d="M52 126C56 76 92 40 144 40C188 40 226 78 272 90C318 102 368 108 394 126H52Z"
                  fill={activeLayerId === 'upper' ? '#6B2420' : '#D9D2C7'}
                  fillOpacity={activeLayerId === 'upper' ? '0.22' : '0.45'}
                  stroke={activeLayerId === 'upper' ? '#6B2420' : '#4A4640'}
                  strokeWidth="1.75"
                  className="cursor-pointer transition-colors"
                  onClick={() => setActiveLayerId('upper')}
                />
                {/* Cork Footbed */}
                <rect
                  x="60"
                  y="130"
                  width="326"
                  height="16"
                  rx="2"
                  fill={activeLayerId === 'cork' ? '#6B2420' : '#E5DDD0'}
                  fillOpacity={activeLayerId === 'cork' ? '0.28' : '0.9'}
                  stroke={activeLayerId === 'cork' ? '#6B2420' : '#736D65'}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors"
                  onClick={() => setActiveLayerId('cork')}
                />
                {/* Storm / Flat Welt */}
                <path
                  d="M44 134H62V152H44V134ZM384 134H402V152H384V134Z"
                  fill={activeLayerId === 'welt' ? '#6B2420' : '#312F2D'}
                  stroke="#1A1918"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors"
                  onClick={() => setActiveLayerId('welt')}
                />
                {/* Steel Shank */}
                <rect
                  x="130"
                  y="148"
                  width="125"
                  height="7"
                  rx="1"
                  fill={activeLayerId === 'shank' ? '#6B2420' : '#736D65'}
                  className="cursor-pointer transition-colors"
                  onClick={() => setActiveLayerId('shank')}
                />
                {/* Oak-Bark Outsole + Stacked Heel */}
                <path
                  d="M44 156H402V172H145V196H44V156Z"
                  fill={activeLayerId === 'outsole' ? '#6B2420' : '#262321'}
                  fillOpacity={activeLayerId === 'outsole' ? '0.88' : '0.92'}
                  stroke="#1A1918"
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors"
                  onClick={() => setActiveLayerId('outsole')}
                />
                {/* Dimension callout lines */}
                <line x1="44" y1="208" x2="402" y2="208" stroke="#948D82" strokeWidth="1" strokeDasharray="3 3" />
                <text x="223" y="218" textAnchor="middle" fill="#5B564E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  270° / 360° LOCK-STITCHED WELT ARCHITECTURE
                </text>
              </svg>

              <div className="mt-6 pt-5 border-t border-[#EFECE6]">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h3 className="text-base font-semibold text-[#1A1918]">{activeLayer.title}</h3>
                  <span className="font-mono-tabular text-xs text-[#6B2420] font-medium">
                    Gauge {activeLayer.thickness}
                  </span>
                </div>
                <p className="text-sm text-[#4A4640] leading-relaxed">{activeLayer.detail}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#736D65] font-medium mb-2">
                Select Structural Layer
              </p>
              <div className="divide-y divide-[#DED8CE] border-y border-[#DED8CE] bg-[#FFFFFF]">
                {GOODYEAR_LAYERS.map((layer) => {
                  const active = layer.id === activeLayerId;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerId(layer.id)}
                      className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        active ? 'bg-[#F7F5F2]' : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          active ? 'text-[#6B2420]' : 'text-[#1A1918]'
                        }`}
                      >
                        {layer.title}
                      </span>
                      <span className="font-mono-tabular text-xs text-[#5B564E] shrink-0">
                        {layer.thickness}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="lasts" className="pt-4">
              <p className="text-xs uppercase tracking-widest text-[#6B2420] font-medium mb-2">
                Northampton Last Profiles
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1A1918] mb-4">
                Three signature beechwood geometries
              </h3>
              <div className="overflow-x-auto bg-[#FFFFFF] border border-[#DED8CE] rounded-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2DDD5] bg-[#F7F5F2] text-[#5B564E]">
                      <th className="py-3 px-4 font-medium">Last</th>
                      <th className="py-3 px-4 font-medium">Toe Profile</th>
                      <th className="py-3 px-4 font-medium">Instep</th>
                      <th className="py-3 px-4 font-medium">Recommended</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] text-[#1A1918]">
                    {LAST_REFERENCE_SPECS.map((spec) => (
                      <tr key={spec.last}>
                        <td className="py-3.5 px-4 font-mono-tabular font-medium whitespace-nowrap">
                          {spec.last}
                        </td>
                        <td className="py-3.5 px-4">{spec.toeProfile}</td>
                        <td className="py-3.5 px-4 text-[#4A4640]">{spec.instepVolume}</td>
                        <td className="py-3.5 px-4 text-[#4A4640]">{spec.recommendedFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
