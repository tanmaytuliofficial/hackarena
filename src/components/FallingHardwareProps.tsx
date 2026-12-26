import React from 'react';

interface PropConfig {
  id: string;
  alt: string;
  src: string;
  sideClass: string;
  sizeClass: string;
  duration: string;
  delay: string;
  startRotate: number;
  endRotate: number;
  swayX: number;
}

const FALLING_PROPS: PropConfig[] = [
  // Left lane
  {
    id: 'mouse',
    alt: 'Wireless gaming mouse',
    src: '/props/mouse.jpg',
    sideClass: 'left-[-12px] sm:left-[1%] lg:left-[2%]',
    sizeClass: 'w-28 h-28 sm:w-40 sm:h-40 lg:w-52 lg:h-52',
    duration: '13s',
    delay: '-1.5s',
    startRotate: -14,
    endRotate: 18,
    swayX: 18,
  },
  {
    id: 'esp32',
    alt: 'ESP32 microcontroller board',
    src: '/props/esp32.jpg',
    sideClass: 'left-[2%] sm:left-[6%] lg:left-[10%]',
    sizeClass: 'hidden sm:block sm:w-36 sm:h-36 lg:w-48 lg:h-48',
    duration: '15.5s',
    delay: '-7.5s',
    startRotate: 12,
    endRotate: -18,
    swayX: -14,
  },
  {
    id: 'arduino',
    alt: 'Arduino Uno board',
    src: '/props/arduino.jpg',
    sideClass: 'left-[-8px] lg:left-[1%]',
    sizeClass: 'hidden md:block md:w-44 md:h-44 lg:w-56 lg:h-56',
    duration: '17s',
    delay: '-12s',
    startRotate: -10,
    endRotate: 14,
    swayX: 12,
  },
  // Right lane
  {
    id: 'keyboard',
    alt: 'Custom mechanical keyboard',
    src: '/props/keyboard.jpg',
    sideClass: 'right-[-18px] sm:right-[0%] lg:right-[1%]',
    sizeClass: 'w-32 h-32 sm:w-44 sm:h-44 lg:w-60 lg:h-60',
    duration: '14s',
    delay: '-3s',
    startRotate: 14,
    endRotate: -16,
    swayX: -16,
  },
  {
    id: 'raspberry-pi',
    alt: 'Raspberry Pi board',
    src: '/props/raspberry-pi.jpg',
    sideClass: 'right-[1%] sm:right-[5%] lg:right-[9%]',
    sizeClass: 'hidden sm:block sm:w-40 sm:h-40 lg:w-52 lg:h-52',
    duration: '16s',
    delay: '-9s',
    startRotate: -12,
    endRotate: 16,
    swayX: 14,
  },
  {
    id: 'microchip',
    alt: 'AI microchip processor',
    src: '/props/microchip.jpg',
    sideClass: 'right-[-6px] lg:right-[2%]',
    sizeClass: 'hidden md:block md:w-36 md:h-36 lg:w-48 lg:h-48',
    duration: '12.5s',
    delay: '-11s',
    startRotate: 18,
    endRotate: -20,
    swayX: -12,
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
            transform: translate3d(0, -260px, 0) rotate(var(--r-start));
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
            transform: translate3d(0, 820px, 0) rotate(var(--r-end));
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
            top: 24%;
            opacity: 0.92;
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
          className={`hardware-fall-item absolute top-0 ${prop.sideClass} ${prop.sizeClass}`}
        >
          <img
            src={prop.src}
            alt={prop.alt}
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain mix-blend-multiply drop-shadow-[0_18px_28px_rgba(15,23,42,0.14)]"
          />
        </div>
      ))}
    </div>
  );
};
