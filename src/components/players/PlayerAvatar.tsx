"use client";

import React from "react";

interface PlayerAvatarProps {
  name: string;
  photoUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-6 h-6 text-[7px]",
  md: "w-10 h-10 text-xs",
  lg: "w-24 h-24 sm:w-28 sm:h-28 text-2xl",
};

export function PlayerAvatar({ name, photoUrl, size = "sm", className = "" }: PlayerAvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  const sizeClass = sizeClasses[size];

  return (
    <div
      className={`rounded-full overflow-hidden bg-slate-800 flex-shrink-0 flex items-center justify-center relative border border-slate-750 shadow-inner ${sizeClass} ${className}`}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
            const parent = (e.target as HTMLImageElement).parentElement;
            const fallback = parent?.querySelector(".avatar-fallback") as HTMLDivElement;
            if (fallback) fallback.style.display = "flex";
          }}
        />
      ) : null}
      <div
        className="avatar-fallback absolute inset-0 w-full h-full flex items-center justify-center font-black text-slate-400 bg-gradient-to-br from-slate-800 to-slate-900 uppercase"
        style={{ display: photoUrl ? "none" : "flex" }}
      >
        {initials}
      </div>
    </div>
  );
}
