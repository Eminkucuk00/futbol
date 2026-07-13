import { create } from "zustand";

export interface PositionSlot {
  id: string; // position unique identifier like "GK", "DEF_1", etc.
  roleLabel: string; // human readable name
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  playerId: string | null; // assigned player ID
}

export interface LineupState {
  formation: string;
  slots: PositionSlot[];
  kitStyle: string;
  setFormation: (formation: string) => void;
  assignPlayer: (slotId: string, playerId: string | null) => void;
  updateSlotPosition: (slotId: string, x: number, y: number) => void;
  loadLineup: (formation: string, savedPositions: Array<{ roleLabel: string; x: number; y: number; playerId: string }>) => void;
  resetLineup: () => void;
  setKitStyle: (kitStyle: string) => void;
}

const FORMATIONS: Record<string, Omit<PositionSlot, "playerId">[]> = {
  "4-3-3": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LB", roleLabel: "LB", x: 15, y: 70 },
    { id: "LCB", roleLabel: "LCB", x: 38, y: 72 },
    { id: "RCB", roleLabel: "RCB", x: 62, y: 72 },
    { id: "RB", roleLabel: "RB", x: 85, y: 70 },
    { id: "LCM", roleLabel: "LCM", x: 30, y: 48 },
    { id: "CM", roleLabel: "CM", x: 50, y: 52 },
    { id: "RCM", roleLabel: "RCM", x: 70, y: 48 },
    { id: "LW", roleLabel: "LW", x: 20, y: 20 },
    { id: "ST", roleLabel: "ST", x: 50, y: 15 },
    { id: "RW", roleLabel: "RW", x: 80, y: 20 },
  ],
  "4-4-2": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LB", roleLabel: "LB", x: 15, y: 70 },
    { id: "LCB", roleLabel: "LCB", x: 38, y: 72 },
    { id: "RCB", roleLabel: "RCB", x: 62, y: 72 },
    { id: "RB", roleLabel: "RB", x: 85, y: 70 },
    { id: "LM", roleLabel: "LM", x: 15, y: 45 },
    { id: "LCM", roleLabel: "LCM", x: 38, y: 48 },
    { id: "RCM", roleLabel: "RCM", x: 62, y: 48 },
    { id: "RM", roleLabel: "RM", x: 85, y: 45 },
    { id: "LS", roleLabel: "LS", x: 35, y: 18 },
    { id: "RS", roleLabel: "RS", x: 65, y: 18 },
  ],
  "3-5-2": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LCB", roleLabel: "LCB", x: 28, y: 72 },
    { id: "CB", roleLabel: "CB", x: 50, y: 74 },
    { id: "RCB", roleLabel: "RCB", x: 72, y: 72 },
    { id: "LWB", roleLabel: "LWB", x: 12, y: 45 },
    { id: "LCM", roleLabel: "LCM", x: 32, y: 50 },
    { id: "DM", roleLabel: "DM", x: 50, y: 55 },
    { id: "RCM", roleLabel: "RCM", x: 68, y: 50 },
    { id: "RWB", roleLabel: "RWB", x: 88, y: 45 },
    { id: "LS", roleLabel: "LS", x: 35, y: 18 },
    { id: "RS", roleLabel: "RS", x: 65, y: 18 },
  ],
  "5-3-2": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LWB", roleLabel: "LWB", x: 10, y: 68 },
    { id: "LCB", roleLabel: "LCB", x: 30, y: 72 },
    { id: "CB", roleLabel: "CB", x: 50, y: 74 },
    { id: "RCB", roleLabel: "RCB", x: 70, y: 72 },
    { id: "RWB", roleLabel: "RWB", x: 90, y: 68 },
    { id: "LCM", roleLabel: "LCM", x: 30, y: 48 },
    { id: "CM", roleLabel: "CM", x: 50, y: 52 },
    { id: "RCM", roleLabel: "RCM", x: 70, y: 48 },
    { id: "LS", roleLabel: "LS", x: 35, y: 18 },
    { id: "RS", roleLabel: "RS", x: 65, y: 18 },
  ],
  "4-2-3-1": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LB", roleLabel: "LB", x: 15, y: 70 },
    { id: "LCB", roleLabel: "LCB", x: 38, y: 72 },
    { id: "RCB", roleLabel: "RCB", x: 62, y: 72 },
    { id: "RB", roleLabel: "RB", x: 85, y: 70 },
    { id: "LDM", roleLabel: "LDM", x: 38, y: 55 },
    { id: "RDM", roleLabel: "RDM", x: 62, y: 55 },
    { id: "LW", roleLabel: "LW", x: 18, y: 35 },
    { id: "CAM", roleLabel: "CAM", x: 50, y: 38 },
    { id: "RW", roleLabel: "RW", x: 82, y: 35 },
    { id: "ST", roleLabel: "ST", x: 50, y: 15 },
  ],
  "4-1-4-1": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LB", roleLabel: "LB", x: 15, y: 70 },
    { id: "LCB", roleLabel: "LCB", x: 38, y: 72 },
    { id: "RCB", roleLabel: "RCB", x: 62, y: 72 },
    { id: "RB", roleLabel: "RB", x: 85, y: 70 },
    { id: "DM", roleLabel: "DM", x: 50, y: 58 },
    { id: "LM", roleLabel: "LM", x: 15, y: 40 },
    { id: "LCM", roleLabel: "LCM", x: 38, y: 42 },
    { id: "RCM", roleLabel: "RCM", x: 62, y: 42 },
    { id: "RM", roleLabel: "RM", x: 85, y: 40 },
    { id: "ST", roleLabel: "ST", x: 50, y: 15 },
  ],
  "3-4-3": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LCB", roleLabel: "LCB", x: 28, y: 72 },
    { id: "CB", roleLabel: "CB", x: 50, y: 74 },
    { id: "RCB", roleLabel: "RCB", x: 72, y: 72 },
    { id: "LM", roleLabel: "LM", x: 15, y: 48 },
    { id: "LCM", roleLabel: "LCM", x: 38, y: 50 },
    { id: "RCM", roleLabel: "RCM", x: 62, y: 50 },
    { id: "RM", roleLabel: "RM", x: 85, y: 48 },
    { id: "LW", roleLabel: "LW", x: 22, y: 20 },
    { id: "ST", roleLabel: "ST", x: 50, y: 15 },
    { id: "RW", roleLabel: "RW", x: 78, y: 20 },
  ],
  "4-5-1": [
    { id: "GK", roleLabel: "GK", x: 50, y: 88 },
    { id: "LB", roleLabel: "LB", x: 15, y: 70 },
    { id: "LCB", roleLabel: "LCB", x: 38, y: 72 },
    { id: "RCB", roleLabel: "RCB", x: 62, y: 72 },
    { id: "RB", roleLabel: "RB", x: 85, y: 70 },
    { id: "LM", roleLabel: "LM", x: 15, y: 45 },
    { id: "LCM", roleLabel: "LCM", x: 35, y: 48 },
    { id: "CM", roleLabel: "CM", x: 50, y: 52 },
    { id: "RCM", roleLabel: "RCM", x: 65, y: 48 },
    { id: "RM", roleLabel: "RM", x: 85, y: 45 },
    { id: "ST", roleLabel: "ST", x: 50, y: 15 },
  ],
};

export const useLineupStore = create<LineupState>((set) => ({
  formation: "4-3-3",
  slots: FORMATIONS["4-3-3"].map((s) => ({ ...s, playerId: null })),
  kitStyle: "yellow-red",
  
  setFormation: (formation) =>
    set((state) => {
      const template = FORMATIONS[formation] || FORMATIONS["4-3-3"];
      // Keep existing player assignments if roles match, or assign to first available slots
      const currentAssignments = state.slots
        .filter((s) => s.playerId !== null)
        .map((s) => s.playerId as string);

      const newSlots = template.map((s, index) => {
        // Simple reassignment of players to new positions in order
        const playerId = currentAssignments[index] || null;
        return {
          ...s,
          playerId,
        };
      });

      return {
        formation,
        slots: newSlots,
      };
    }),

  assignPlayer: (slotId, playerId) =>
    set((state) => {
      // If the player is already assigned somewhere else, clear that slot first
      const slots = state.slots.map((s) => {
        if (playerId !== null && s.playerId === playerId) {
          return { ...s, playerId: null };
        }
        if (s.id === slotId) {
          return { ...s, playerId };
        }
        return s;
      });
      return { slots };
    }),

  updateSlotPosition: (slotId, x, y) =>
    set((state) => ({
      slots: state.slots.map((s) => (s.id === slotId ? { ...s, x, y } : s)),
    })),

  loadLineup: (formation, savedPositions) =>
    set(() => {
      const template = FORMATIONS[formation] || FORMATIONS["4-3-3"];
      const slots = template.map((t) => {
        const saved = savedPositions.find((s) => s.roleLabel === t.roleLabel);
        return {
          ...t,
          playerId: saved?.playerId || null,
          x: saved?.x !== undefined ? saved.x : t.x,
          y: saved?.y !== undefined ? saved.y : t.y,
        };
      });
      return { formation, slots };
    }),

  resetLineup: () =>
    set((state) => ({
      slots: state.slots.map((s) => ({ ...s, playerId: null })),
    })),

  setKitStyle: (kitStyle) =>
    set(() => ({
      kitStyle,
    })),
}));
