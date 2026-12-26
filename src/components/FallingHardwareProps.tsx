import React from 'react';

interface PropConfig {
  id: string;
  label: string;
  sideClass: string;
  sizeClass: string;
  duration: string;
  delay: string;
  startRotate: number;
  endRotate: number;
  swayX: number;
  svg: React.ReactNode;
}

const MouseSvg = (
  <svg viewBox="0 0 100 130" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Cable stub */}
    <path d="M50 18 C50 8 44 6 42 2" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
    {/* Body */}
    <rect x="20" y="18" width="60" height="98" rx="30" fill="#1E293B" />
    <rect x="24" y="21" width="52" height="92" rx="26" fill="url(#mouseGrad)" />
    {/* Button seam */}
    <line x1="24" y1="54" x2="76" y2="54" stroke="#CBD5E1" strokeWidth="2.5" />
    <line x1="50" y1="21" x2="50" y2="54" stroke="#CBD5E1" strokeWidth="2.5" />
    {/* Scroll wheel */}
    <rect x="44" y="30" width="12" height="19" rx="6" fill="#0F172A" />
    <rect x="47" y="33" width="6" height="13" rx="3" fill="#22D3EE" />
    {/* Glowing LED strip */}
    <path d="M36 88 Q50 96 64 88" stroke="#2CE574" strokeWidth="3.5" strokeLinecap="round" />
    {/* Side grip buttons */}
    <rect x="17" y="46" width="4" height="16" rx="2" fill="#FF5A6E" />
    <defs>
      <linearGradient id="mouseGrad" x1="24" y1="21" x2="76" y2="113" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>
    </defs>
  </svg>
);

const KeyboardSvg = (
  <svg viewBox="0 0 160 88" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Aluminum frame */}
    <rect x="6" y="10" width="148" height="68" rx="12" fill="#0F172A" />
    <rect x="10" y="13" width="140" height="60" rx="9" fill="#1E293B" />
    {/* Row 1 */}
    <rect x="16" y="19" width="14" height="12" rx="3" fill="#FF5A6E" />
    <rect x="33" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="48" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="63" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="78" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="93" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="108" y="19" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="123" y="19" width="21" height="12" rx="3" fill="#3B82F6" />
    {/* Row 2 */}
    <rect x="16" y="34" width="18" height="12" rx="3" fill="#F59E0B" />
    <rect x="37" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="52" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="67" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="82" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="97" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="112" y="34" width="12" height="12" rx="3" fill="#E2E8F0" />
    <rect x="127" y="34" width="17" height="12" rx="3" fill="#2CE574" />
    {/* Row 3 */}
    <rect x="16" y="49" width="22" height="12" rx="3" fill="#9B7BFF" />
    <rect x="41" y="49" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="56" y="49" width="48" height="12" rx="3" fill="#38BDF8" />
    <rect x="107" y="49" width="12" height="12" rx="3" fill="#F8FAFC" />
    <rect x="122" y="49" width="22" height="12" rx="3" fill="#FF5A6E" />
  </svg>
);

const Esp32Svg = (
  <svg viewBox="0 0 110 140" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Dark matte PCB */}
    <rect x="20" y="10" width="70" height="120" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
    {/* PCB Antenna trace */}
    <path d="M36 22 H44 V16 H52 V22 H60 V16 H68 V22 H74" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Brushed silver RF shield */}
    <rect x="31" y="30" width="48" height="42" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
    <text x="55" y="54" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="800" fontFamily="monospace">
      ESP32
    </text>
    {/* WiFi wave mark */}
    <path d="M49 62 Q55 57 61 62" stroke="#0EA5E9" strokeWidth="1.8" strokeLinecap="round" />
    {/* Gold pins left & right */}
    {[24, 34, 44, 54, 64, 74, 84, 94, 104, 114].map((y) => (
      <React.Fragment key={y}>
        <circle cx="25" cy={y} r="2.8" fill="#FBBF24" />
        <circle cx="85" cy={y} r="2.8" fill="#FBBF24" />
      </React.Fragment>
    ))}
    {/* Chips & components */}
    <rect x="44" y="84" width="22" height="18" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
    <circle cx="38" cy="108" r="3" fill="#22D3EE" />
    <circle cx="72" cy="108" r="3" fill="#FF5A6E" />
    {/* Micro USB port */}
    <rect x="42" y="120" width="26" height="14" rx="2.5" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
  </svg>
);

const RaspberryPiSvg = (
  <svg viewBox="0 0 150 105" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Iconic emerald green PCB */}
    <rect x="8" y="12" width="134" height="82" rx="10" fill="#16A34A" stroke="#15803D" strokeWidth="3" />
    {/* Mounting holes */}
    <circle cx="18" cy="22" r="4" fill="#F8FAFC" stroke="#FBBF24" strokeWidth="2" />
    <circle cx="110" cy="22" r="4" fill="#F8FAFC" stroke="#FBBF24" strokeWidth="2" />
    <circle cx="18" cy="84" r="4" fill="#F8FAFC" stroke="#FBBF24" strokeWidth="2" />
    <circle cx="110" cy="84" r="4" fill="#F8FAFC" stroke="#FBBF24" strokeWidth="2" />
    {/* 40-pin GPIO Header */}
    <rect x="26" y="16" width="76" height="13" rx="2" fill="#1E293B" />
    {[32, 40, 48, 56, 64, 72, 80, 88, 96].map((x) => (
      <React.Fragment key={x}>
        <circle cx={x} cy="20" r="1.8" fill="#FBBF24" />
        <circle cx={x} cy="25" r="1.8" fill="#FBBF24" />
      </React.Fragment>
    ))}
    {/* Broadcom SoC CPU */}
    <rect x="46" y="42" width="28" height="28" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
    <rect x="52" y="48" width="16" height="16" rx="2" fill="#1E293B" />
    <text x="60" y="59" textAnchor="middle" fill="#22D3EE" fontSize="6.5" fontWeight="800" fontFamily="monospace">
      RPi
    </text>
    {/* Silver Ethernet + Dual USB Ports */}
    <rect x="116" y="18" width="28" height="22" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.8" />
    <rect x="116" y="44" width="28" height="19" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
    <rect x="116" y="67" width="28" height="19" rx="3" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
    {/* Tiny USB-C & HDMI */}
    <rect x="24" y="88" width="18" height="8" rx="2" fill="#94A3B8" />
    <rect x="52" y="88" width="18" height="8" rx="2" fill="#94A3B8" />
    {/* Power LED */}
    <circle cx="88" cy="70" r="3.2" fill="#FF5A6E" />
    <circle cx="96" cy="70" r="3.2" fill="#2CE574" />
  </svg>
);

const ArduinoSvg = (
  <svg viewBox="0 0 145 100" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Classic Teal-Blue PCB */}
    <rect x="12" y="10" width="122" height="80" rx="8" fill="#00979D" stroke="#006D73" strokeWidth="3" />
    {/* Silver USB-B port */}
    <rect x="4" y="22" width="24" height="24" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" />
    {/* Black DC barrel jack */}
    <rect x="6" y="60" width="22" height="20" rx="3" fill="#1E293B" />
    {/* Pin Headers top & bottom */}
    <rect x="42" y="14" width="76" height="8" rx="2" fill="#1E293B" />
    <rect x="48" y="78" width="66" height="8" rx="2" fill="#1E293B" />
    {/* ATmega DIP chip */}
    <rect x="48" y="48" width="58" height="18" rx="2" fill="#0F172A" />
    <text x="77" y="60" textAnchor="middle" fill="#93C5FD" fontSize="8" fontWeight="700" fontFamily="monospace">
      UNO R3
    </text>
    {/* Reset button */}
    <circle cx="118" cy="28" r="5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.5" />
    <circle cx="118" cy="28" r="2.8" fill="#FF5A6E" />
    {/* LEDs */}
    <circle cx="42" cy="34" r="3" fill="#2CE574" />
    <circle cx="52" cy="34" r="3" fill="#FBBF24" />
  </svg>
);

const MicrochipSvg = (
  <svg viewBox="0 0 110 110" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Gold pins all 4 sides */}
    {[30, 42, 54, 66, 78].map((pos) => (
      <React.Fragment key={pos}>
        <rect x={pos - 2.5} y="8" width="5" height="14" rx="2" fill="#FBBF24" />
        <rect x={pos - 2.5} y="88" width="5" height="14" rx="2" fill="#FBBF24" />
        <rect x="8" y={pos - 2.5} width="14" height="5" rx="2" fill="#FBBF24" />
        <rect x="88" y={pos - 2.5} width="14" height="5" rx="2" fill="#FBBF24" />
      </React.Fragment>
    ))}
    {/* Package */}
    <rect x="20" y="20" width="70" height="70" rx="12" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
    <rect x="30" y="30" width="50" height="50" rx="8" fill="#334155" />
    <rect x="38" y="38" width="34" height="34" rx="5" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
    <text x="55" y="59" textAnchor="middle" fill="#22D3EE" fontSize="11" fontWeight="800" fontFamily="monospace">
      AI
    </text>
  </svg>
);

const CoffeeMugSvg = (
  <svg viewBox="0 0 110 110" className="w-full h-full" fill="none" aria-hidden="true">
    {/* Steam */}
    <path d="M40 28 C36 20 44 16 40 10" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
    <path d="M56 26 C52 18 60 14 56 8" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
    {/* Handle */}
    <path d="M78 46 H86 C95 46 95 74 86 74 H78" stroke="#F97316" strokeWidth="8" strokeLinecap="round" fill="none" />
    {/* Mug body */}
    <rect x="22" y="34" width="58" height="60" rx="12" fill="#FF6B35" stroke="#EA580C" strokeWidth="2.5" />
    {/* Coffee surface */}
    <ellipse cx="51" cy="36" rx="25" ry="5" fill="#451A03" />
    {/* Label */}
    <text x="51" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800" fontFamily="monospace">
      &lt;/&gt;
    </text>
  </svg>
);

const BreadboardSvg = (
  <svg viewBox="0 0 140 90" className="w-full h-full" fill="none" aria-hidden="true">
    <rect x="8" y="10" width="124" height="70" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
    {/* Power rails */}
    <line x1="16" y1="20" x2="124" y2="20" stroke="#FF5A6E" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="16" y1="70" x2="124" y2="70" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
    {/* Center groove */}
    <rect x="16" y="42" width="108" height="6" rx="2" fill="#E2E8F0" />
    {/* Jumper wires */}
    <path d="M28 28 Q50 4 72 28" stroke="#2CE574" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M62 62 Q82 84 102 62" stroke="#9B7BFF" strokeWidth="4" strokeLinecap="round" fill="none" />
    {/* Glowing LED */}
    <circle cx="96" cy="32" r="7" fill="#FF5A6E" />
    <circle cx="94" cy="30" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
    <circle cx="46" cy="58" r="7" fill="#FBBF24" />
    <circle cx="44" cy="56" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
  </svg>
);

const FALLING_PROPS: PropConfig[] = [
  // Left lane
  {
    id: 'mouse',
    label: 'Wireless Mouse',
    sideClass: 'left-[2%] lg:left-[5%]',
    sizeClass: 'w-16 h-20 sm:w-24 sm:h-28 lg:w-28 lg:h-32',
    duration: '13s',
    delay: '-2s',
    startRotate: -18,
    endRotate: 22,
    swayX: 16,
    svg: MouseSvg,
  },
  {
    id: 'esp32',
    label: 'ESP32 Board',
    sideClass: 'left-[9%] lg:left-[13%]',
    sizeClass: 'hidden sm:block w-20 h-24 lg:w-24 lg:h-28',
    duration: '15.5s',
    delay: '-8s',
    startRotate: 14,
    endRotate: -24,
    swayX: -14,
    svg: Esp32Svg,
  },
  {
    id: 'arduino',
    label: 'Arduino Uno',
    sideClass: 'left-[1%] lg:left-[3%]',
    sizeClass: 'hidden md:block w-28 h-20 lg:w-32 lg:h-24',
    duration: '17s',
    delay: '-12.5s',
    startRotate: -12,
    endRotate: 18,
    swayX: 12,
    svg: ArduinoSvg,
  },
  {
    id: 'coffee',
    label: 'Hackathon Coffee',
    sideClass: 'left-[6%] lg:left-[10%]',
    sizeClass: 'hidden lg:block w-24 h-24',
    duration: '14.5s',
    delay: '-5.5s',
    startRotate: 10,
    endRotate: -16,
    swayX: -10,
    svg: CoffeeMugSvg,
  },
  // Right lane
  {
    id: 'keyboard',
    label: 'Mechanical Keyboard',
    sideClass: 'right-[1%] lg:right-[4%]',
    sizeClass: 'w-24 h-14 sm:w-32 sm:h-20 lg:w-40 lg:h-24',
    duration: '14s',
    delay: '-3.5s',
    startRotate: 16,
    endRotate: -18,
    swayX: -16,
    svg: KeyboardSvg,
  },
  {
    id: 'raspberry-pi',
    label: 'Raspberry Pi',
    sideClass: 'right-[8%] lg:right-[12%]',
    sizeClass: 'hidden sm:block w-24 h-20 lg:w-32 lg:h-24',
    duration: '16s',
    delay: '-9.5s',
    startRotate: -14,
    endRotate: 20,
    swayX: 14,
    svg: RaspberryPiSvg,
  },
  {
    id: 'microchip',
    label: 'AI Chip',
    sideClass: 'right-[3%] lg:right-[6%]',
    sizeClass: 'hidden md:block w-20 h-20 lg:w-24 lg:h-24',
    duration: '12.5s',
    delay: '-11s',
    startRotate: 20,
    endRotate: -26,
    swayX: -12,
    svg: MicrochipSvg,
  },
  {
    id: 'breadboard',
    label: 'Breadboard',
    sideClass: 'right-[7%] lg:right-[11%]',
    sizeClass: 'hidden lg:block w-28 h-20',
    duration: '18s',
    delay: '-6.5s',
    startRotate: -10,
    endRotate: 15,
    swayX: 10,
    svg: BreadboardSvg,
  },
];

export const FallingHardwareProps: React.FC = () => {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      <style>{`
        @keyframes hackHardwareFall {
          0% {
            transform: translate3d(0, -180px, 0) rotate(var(--r-start));
            opacity: 0;
          }
          8% {
            opacity: 1;
          }
          50% {
            transform: translate3d(var(--sway-x), 300px, 0) rotate(calc((var(--r-start) + var(--r-end)) / 2));
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translate3d(0, 760px, 0) rotate(var(--r-end));
            opacity: 0;
          }
        }
        .hardware-fall-item {
          animation-name: hackHardwareFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform, opacity;
        }
        @media (prefers-reduced-motion: reduce) {
          .hardware-fall-item {
            animation: none;
            top: 28%;
            opacity: 0.85;
          }
        }
      `}</style>

      {FALLING_PROPS.map((prop) => (
        <div
          key={prop.id}
          style={
            {
              animationDuration: prop.duration,
              animationDelay: prop.delay,
              '--r-start': `${prop.startRotate}deg`,
              '--r-end': `${prop.endRotate}deg`,
              '--sway-x': `${prop.swayX}px`,
            } as React.CSSProperties
          }
          className={`hardware-fall-item absolute top-0 ${prop.sideClass} ${prop.sizeClass} drop-shadow-[0_14px_22px_rgba(15,23,42,0.16)]`}
        >
          {prop.svg}
        </div>
      ))}
    </div>
  );
};
