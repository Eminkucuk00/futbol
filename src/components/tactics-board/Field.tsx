import React from "react";
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  DragEndEvent,
} from "@dnd-kit/core";
import { Player } from "@prisma/client";
import { useLineupStore } from "@/store/useLineupStore";
import { PlayerCard } from "./PlayerCard";

interface FieldProps {
  squadPlayers: Player[];
  onSlotAssign: (slotId: string) => void;
}

export function Field({ squadPlayers, onSlotAssign }: FieldProps) {
  const { slots, assignPlayer, updateSlotPosition } = useLineupStore();

  // Configure sensors to allow clicking without immediately dragging
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6, // 6px movement triggers drag, allowing simple clicks/taps
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const slotId = active.id as string;
    const container = document.getElementById("tactics-pitch");
    
    if (container) {
      const rect = container.getBoundingClientRect();
      const percentXChange = (delta.x / rect.width) * 100;
      const percentYChange = (delta.y / rect.height) * 100;

      const slot = slots.find((s) => s.id === slotId);
      if (slot) {
        // Limit coordinates between 5% and 95% to prevent cards going off the field
        const newX = Math.max(5, Math.min(95, slot.x + percentXChange));
        const newY = Math.max(5, Math.min(95, slot.y + percentYChange));
        updateSlotPosition(slotId, newX, newY);
      }
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div id="lineup-export-area" className="relative w-full max-w-2xl mx-auto aspect-[3/4] bg-emerald-950 rounded-xl overflow-hidden shadow-2xl border border-emerald-800 select-none">
        
        {/* SVG Football Field Graphics */}
        <svg
          id="tactics-pitch"
          viewBox="0 0 300 400"
          className="absolute inset-0 w-full h-full text-emerald-500/20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {/* Pitch grass pattern stripes */}
          <g fill="rgba(16, 185, 129, 0.03)" stroke="none">
            <rect x="0" y="0" width="300" height="40" />
            <rect x="0" y="80" width="300" height="40" />
            <rect x="0" y="160" width="300" height="40" />
            <rect x="0" y="240" width="300" height="40" />
            <rect x="0" y="320" width="300" height="40" />
          </g>

          {/* Outer Border */}
          <rect x="10" y="10" width="280" height="380" fill="none" strokeWidth="2" />

          {/* Halfway line */}
          <line x1="10" y1="200" x2="290" y2="200" />
          
          {/* Center Circle */}
          <circle cx="150" cy="200" r="35" />
          <circle cx="150" cy="200" r="1.5" fill="currentColor" />

          {/* Penalty Box (Top) */}
          <rect x="75" y="10" width="150" height="60" />
          {/* Goal Box (Top) */}
          <rect x="110" y="10" width="80" height="20" />
          {/* Penalty Spot & Arc (Top) */}
          <circle cx="150" cy="50" r="1.5" fill="currentColor" />
          <path d="M 120 70 A 35 35 0 0 0 180 70" />

          {/* Penalty Box (Bottom) */}
          <rect x="75" y="330" width="150" height="60" />
          {/* Goal Box (Bottom) */}
          <rect x="110" y="370" width="80" height="20" />
          {/* Penalty Spot & Arc (Bottom) */}
          <circle cx="150" cy="350" r="1.5" fill="currentColor" />
          <path d="M 120 330 A 35 35 0 0 1 180 330" />

          {/* Corner Arcs */}
          {/* Top Left */}
          <path d="M 10 20 A 10 10 0 0 0 20 10" />
          {/* Top Right */}
          <path d="M 280 10 A 10 10 0 0 0 290 20" />
          {/* Bottom Left */}
          <path d="M 10 380 A 10 10 0 0 1 20 390" />
          {/* Bottom Right */}
          <path d="M 280 390 A 10 10 0 0 1 290 380" />
        </svg>

        {/* Player Cards Placed Absolute on the Pitch */}
        {slots.map((slot) => {
          const assignedPlayer = squadPlayers.find((p) => p.id === slot.playerId) || null;
          return (
            <PlayerCard
              key={slot.id}
              id={slot.id}
              roleLabel={slot.roleLabel}
              x={slot.x}
              y={slot.y}
              player={assignedPlayer}
              onAssignClick={() => onSlotAssign(slot.id)}
              onRemoveClick={() => assignPlayer(slot.id, null)}
            />
          );
        })}
      </div>
    </DndContext>
  );
}
