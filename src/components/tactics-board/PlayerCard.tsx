import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Player } from "@prisma/client";
import { X, Search } from "lucide-react";
import { useLineupStore } from "@/store/useLineupStore";
import { Jersey } from "./Jersey";

interface PlayerCardProps {
  id: string; // Slot ID (e.g., "GK", "LB")
  roleLabel: string;
  x: number;
  y: number;
  player: Player | null;
  onAssignClick: () => void;
  onRemoveClick: () => void;
}

export function PlayerCard({
  id,
  roleLabel,
  x,
  y,
  player,
  onAssignClick,
  onRemoveClick,
}: PlayerCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
  });

  const kitStyle = useLineupStore((state) => state.kitStyle);

  const style = {
    top: `${y}%`,
    left: `${x}%`,
    transform: transform ? CSS.Translate.toString(transform) : undefined,
    zIndex: isDragging ? 50 : 10,
  };

  // Helper to extract clean surname or short name (e.g. "Lionel Messi" -> "Messi")
  const getLastName = (fullName: string) => {
    if (!fullName) return "";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length <= 1) return fullName;
    
    // If last part is "Júnior" or similar suffix, take last two
    const lastPart = parts[parts.length - 1];
    if (["júnior", "jr", "jr.", "senio", "sr"].includes(lastPart.toLowerCase()) && parts.length > 2) {
      return parts[parts.length - 2] + " " + lastPart;
    }
    
    return lastPart;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="absolute -translate-x-1/2 -translate-y-1/2 select-none group flex flex-col items-center"
    >
      {player ? (
        // Assigned Player Token (Jersey representation)
        <div className="relative flex flex-col items-center cursor-grab active:cursor-grabbing">
          
          {/* Jersey and rating wrapper */}
          <div
            {...attributes}
            {...listeners}
            className={`relative transition-transform ${isDragging ? "scale-110 opacity-75" : "hover:scale-105"}`}
          >
            {/* SVG Jersey */}
            <Jersey styleName={kitStyle} className="w-12 h-12 sm:w-14 sm:h-14 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.4)]" />
            
            {/* Rating badge overlapping jersey */}
            <div className="absolute -top-1.5 -right-1.5 bg-emerald-600 border border-slate-950 text-white text-[8px] sm:text-[10px] font-black rounded px-1 py-0.5 leading-none shadow-md">
              {player.rating}
            </div>

            {/* Position label indicator */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-slate-400 text-[6px] sm:text-[7px] font-black rounded-full px-1 py-0.2 leading-none">
              {roleLabel}
            </div>
          </div>

          {/* Name Pill Badge */}
          <div className="mt-1 bg-slate-950/90 border border-slate-800 text-slate-200 rounded px-1.5 py-0.5 shadow-lg text-[9px] sm:text-[10px] font-bold text-center leading-none max-w-[65px] sm:max-w-[85px] truncate">
            {getLastName(player.name)}
          </div>

          {/* Action Overlay buttons */}
          <div className="absolute -top-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-auto">
            {/* Change Player button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAssignClick();
              }}
              className="w-5 h-5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shadow-lg cursor-pointer"
              title="Oyuncuyu Değiştir"
            >
              <Search className="w-2.5 h-2.5" />
            </button>

            {/* Remove Player button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveClick();
              }}
              className="w-5 h-5 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg cursor-pointer"
              title="Kadrodan Çıkar"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      ) : (
        // Empty Slot (Dotted button)
        <button
          onClick={onAssignClick}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-slate-600/70 hover:border-emerald-500/80 bg-slate-950/60 hover:bg-slate-900/80 text-slate-400 hover:text-emerald-400 flex flex-col items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 ${
            isDragging ? "opacity-30" : ""
          }`}
          {...attributes}
          {...listeners}
        >
          {/* Render an empty grey jersey outlines as placeholder */}
          <Jersey styleName="white" className="w-7 h-7 opacity-30 group-hover:opacity-60 transition-opacity" />
          <span className="text-[8px] sm:text-[9px] font-black uppercase mt-0.5 tracking-wider">
            {roleLabel}
          </span>
        </button>
      )}
    </div>
  );
}
