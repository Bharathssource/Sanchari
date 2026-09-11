import React from "react";

interface PackagePriceProps {
  price: number;
  originalPrice?: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
  showPerPerson?: boolean;
  perPersonText?: string;
  className?: string;
  dominantClassName?: string;
  secondaryClassName?: string;
}

const sizeMap = {
  xs: {
    dominant: "text-xs font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-[10px] font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-[9px] text-gray-500 font-normal",
  },
  sm: {
    dominant: "text-sm xs:text-base font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-[11px] xs:text-xs font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-[10px] text-gray-500 font-normal",
  },
  md: {
    dominant: "text-base xs:text-lg sm:text-xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-xs xs:text-sm font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-[11px] text-gray-500 font-normal",
  },
  lg: {
    dominant: "text-xl xs:text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-xs xs:text-sm font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-xs text-gray-500 font-normal",
  },
  xl: {
    dominant: "text-2xl sm:text-3xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-sm sm:text-base font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-xs sm:text-sm text-gray-500 font-normal",
  },
  "2xl": {
    dominant: "text-2xl sm:text-3xl lg:text-4xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-sm sm:text-base font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-xs sm:text-sm text-gray-500 font-normal",
  },
  "3xl": {
    dominant: "text-3xl sm:text-4xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums",
    secondary: "text-sm sm:text-base font-sans font-medium text-gray-400 line-through tabular-nums",
    perPerson: "text-xs sm:text-sm text-gray-500 font-normal",
  },
};

export default function PackagePrice({
  price,
  originalPrice,
  size = "lg",
  showPerPerson = true,
  perPersonText = "/person",
  className = "",
  dominantClassName = "",
  secondaryClassName = "",
}: PackagePriceProps) {
  const styles = sizeMap[size] || sizeMap.lg;

  return (
    <div className={`flex items-baseline gap-2 shrink-0 ${className}`}>
      {/* 1. Dominant Selling Price */}
      <span className={`${styles.dominant} ${dominantClassName}`}>
        ₹{price.toLocaleString()}
      </span>

      {/* 2. Secondary Struck/Original Price */}
      {originalPrice && originalPrice > price && (
        <span className={`${styles.secondary} ${secondaryClassName}`}>
          ₹{originalPrice.toLocaleString()}
        </span>
      )}

      {/* 3. Per Person Label */}
      {showPerPerson && (
        <span className={styles.perPerson}>
          {perPersonText}
        </span>
      )}
    </div>
  );
}
