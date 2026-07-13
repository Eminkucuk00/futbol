import React, { useId } from "react";

interface JerseyProps {
  styleName: string;
  className?: string;
}

export function Jersey({ styleName, className = "w-14 h-14" }: JerseyProps) {
  const uniqueId = useId();
  const clipId = `jersey-clip-${uniqueId.replace(/:/g, "")}`;
  // Common shirt path
  const shirtPath = "M 25 25 L 38 12 L 50 17 L 62 12 L 75 25 L 68 32 L 64 28 L 64 85 L 36 85 L 36 28 L 32 32 Z";
  
  // Custom styles definition
  const renderPattern = () => {
    switch (styleName) {
      case "yellow-red":
        // Galatasaray style: Left half Yellow, Right half Red
        return (
          <>
            <rect x="0" y="0" width="50" height="100" fill="#eab308" /> {/* Yellow */}
            <rect x="50" y="0" width="50" height="100" fill="#b91c1c" /> {/* Red */}
          </>
        );
      case "yellow-blue":
        // Fenerbahçe style: Yellow and Blue vertical stripes
        return (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#eab308" /> {/* Yellow base */}
            <rect x="18" y="0" width="16" height="100" fill="#1e3a8a" /> {/* Blue stripes */}
            <rect x="50" y="0" width="16" height="100" fill="#1e3a8a" />
            <rect x="82" y="0" width="16" height="100" fill="#1e3a8a" />
          </>
        );
      case "black-white":
        // Beşiktaş style: Black and White vertical stripes
        return (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#ffffff" /> {/* White base */}
            <rect x="18" y="0" width="16" height="100" fill="#09090b" /> {/* Black stripes */}
            <rect x="50" y="0" width="16" height="100" fill="#09090b" />
            <rect x="82" y="0" width="16" height="100" fill="#09090b" />
          </>
        );
      case "red-black":
        // Milan style: Red and Black vertical stripes
        return (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#dc2626" /> {/* Red base */}
            <rect x="18" y="0" width="16" height="100" fill="#09090b" /> {/* Black stripes */}
            <rect x="50" y="0" width="16" height="100" fill="#09090b" />
            <rect x="82" y="0" width="16" height="100" fill="#09090b" />
          </>
        );
      case "claret-blue":
        // Trabzonspor style: Claret and Blue halves/stripes
        return (
          <>
            <rect x="0" y="0" width="100" height="100" fill="#0284c7" /> {/* Blue base */}
            <rect x="18" y="0" width="22" height="100" fill="#7f1d1d" /> {/* Claret stripes */}
            <rect x="60" y="0" width="22" height="100" fill="#7f1d1d" />
          </>
        );
      case "red":
        // Liverpool style: Solid Red
        return <rect x="0" y="0" width="100" height="100" fill="#dc2626" />;
      case "blue":
        // Chelsea style: Solid Blue
        return <rect x="0" y="0" width="100" height="100" fill="#2563eb" />;
      case "white":
      default:
        // Real Madrid style: Solid White
        return <rect x="0" y="0" width="100" height="100" fill="#ffffff" />;
    }
  };

  // Collar and sleeve border colors
  const getBorderColor = () => {
    switch (styleName) {
      case "white":
        return "#cbd5e1"; // light grey border for white
      case "yellow-red":
        return "#b91c1c";
      case "yellow-blue":
        return "#eab308";
      case "black-white":
        return "#18181b";
      default:
        return "#ffffff";
    }
  };

  const getCollarColor = () => {
    switch (styleName) {
      case "white":
        return "#1e3a8a"; // Blue collar
      case "red":
        return "#ffffff"; // White collar
      case "blue":
        return "#ffffff"; // White collar
      case "yellow-red":
        return "#b91c1c";
      case "yellow-blue":
        return "#1e3a8a";
      case "black-white":
        return "#09090b";
      default:
        return "#475569";
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Clip path of the jersey shape */}
        <clipPath id={clipId}>
          <path d={shirtPath} />
        </clipPath>
      </defs>
      
      {/* Base shadow */}
      <path
        d={shirtPath}
        fill="rgba(0,0,0,0.25)"
        transform="translate(1.5, 1.5)"
      />
      
      {/* Clipped design pattern */}
      <g clipPath={`url(#${clipId})`}>
        {renderPattern()}
      </g>
      
      {/* Outer shirt border */}
      <path
        d={shirtPath}
        fill="none"
        stroke={getBorderColor()}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      
      {/* Collar outline/detail */}
      <path
        d="M 40 14 Q 50 24 60 14"
        fill="none"
        stroke={getCollarColor()}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
