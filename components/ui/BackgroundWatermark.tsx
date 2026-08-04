"use client";

export default function BackgroundWatermark() {
  return (
    <div className="absolute inset-x-0 bottom-0 pointer-events-none z-0 overflow-hidden opacity-15">
      <svg
        viewBox="0 0 1440 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto object-cover"
      >
        <path
          d="M0 280L120 220C240 160 480 40 720 70C960 100 1200 280 1320 280H1440V280H0Z"
          fill="#0F3D2E"
          fillOpacity="0.3"
        />
        <path
          d="M0 280L80 190L160 250L280 140L400 230L520 120L640 210L760 90L880 200L1000 110L1120 220L1240 130L1360 230L1440 180V280H0Z"
          fill="#D4AF37"
          fillOpacity="0.25"
        />
      </svg>
    </div>
  );
}
