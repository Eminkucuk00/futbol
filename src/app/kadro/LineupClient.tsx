"use client";

import React, { useState, useEffect } from "react";
import { Player, Lineup, LineupPosition } from "@prisma/client";
import { useLineupStore } from "@/store/useLineupStore";
import { Field } from "@/components/tactics-board/Field";
import { FormationSelector } from "@/components/tactics-board/FormationSelector";
import { Jersey } from "@/components/tactics-board/Jersey";
import { toPng } from "html-to-image";
import { Download, Save, RefreshCw, X, Search, Settings, Plus } from "lucide-react";

interface LineupClientProps {
  squadPlayers: Player[]; // All players in database
  savedLineups: (Lineup & { positions: LineupPosition[] })[];
  initialFormation: string;
}

export default function LineupClient({
  squadPlayers,
  savedLineups,
  initialFormation,
}: LineupClientProps) {
  const {
    slots,
    formation,
    setFormation,
    assignPlayer,
    loadLineup,
    resetLineup,
    kitStyle,
    setKitStyle,
  } = useLineupStore();

  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [lineupName, setLineupName] = useState("Ana Kadro");
  const [selectedSavedLineupId, setSelectedSavedLineupId] = useState("");
  
  // Search state inside the modal
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Player[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Custom player creation form state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPosition, setCustomPosition] = useState("Offence");
  const [customRating, setCustomRating] = useState("75");
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Initialize store formation
  useEffect(() => {
    if (initialFormation) {
      setFormation(initialFormation);
    }
  }, [initialFormation, setFormation]);

  // Fetch players live when search query changes
  useEffect(() => {
    if (!activeSlotId || showCustomForm) return;

    const fetchPlayers = async () => {
      setSearchLoading(true);
      try {
        const response = await fetch(`/api/players?search=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const data = await response.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Failed to search players:", err);
      } finally {
        setSearchLoading(false);
      }
    };

    // Simple 200ms debounce
    const delayDebounce = setTimeout(() => {
      fetchPlayers();
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, activeSlotId, showCustomForm]);

  // Handle slot assignment click
  const handleSlotAssign = (slotId: string) => {
    setActiveSlotId(slotId);
    setSearchQuery(""); // Reset search query when opening
    setSearchResults([]); // Reset results
    setShowCustomForm(false); // Hide custom player form
    setCustomError("");
  };

  // Assign player to active slot
  const handlePlayerSelect = (playerId: string) => {
    if (activeSlotId) {
      assignPlayer(activeSlotId, playerId);
      setActiveSlotId(null);
    }
  };

  // Handle custom player creation submission
  const handleCreateCustomPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) {
      setCustomError("Lütfen oyuncu adı girin.");
      return;
    }

    setCustomLoading(true);
    setCustomError("");

    try {
      const response = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customName,
          position: customPosition,
          rating: customRating,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create player");

      // Successfully created! Assign it to active slot
      if (activeSlotId) {
        // Also add the new player dynamically to the client-side list so the UI can resolve the name!
        squadPlayers.push(data);
        assignPlayer(activeSlotId, data.id);
        setActiveSlotId(null);
      }
    } catch (err: any) {
      setCustomError(err.message || "Oyuncu eklenirken bir hata oluştu.");
    } finally {
      setCustomLoading(false);
    }
  };

  // Get currently assigned players
  const assignedPlayerIds = slots
    .map((s) => s.playerId)
    .filter((id): id is string => id !== null);

  // Save Lineup to DB
  const handleSaveLineup = async () => {
    setIsSaving(true);
    setSaveMessage(null);

    const positions = slots
      .filter((s) => s.playerId !== null)
      .map((s) => ({
        roleLabel: s.roleLabel,
        x: s.x,
        y: s.y,
        playerId: s.playerId as string,
      }));

    try {
      const response = await fetch("/api/lineup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: lineupName,
          formation,
          positions,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Saving failed");

      setSaveMessage({ type: "success", text: "Kadro başarıyla kaydedildi!" });
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err: any) {
      setSaveMessage({ type: "error", text: err.message || "Kaydetme başarısız." });
    } finally {
      setIsSaving(false);
    }
  };

  // Load selected lineup
  const handleLoadSavedLineup = (id: string) => {
    setSelectedSavedLineupId(id);
    const selected = savedLineups.find((l) => l.id === id);
    if (selected) {
      setLineupName(selected.name);
      loadLineup(selected.formation, selected.positions);
    }
  };

  // Export Field to PNG
  const handleExportPng = () => {
    const pitchElement = document.getElementById("lineup-export-area");
    if (!pitchElement) return;

    toPng(pitchElement, { cacheBust: true, quality: 0.95 })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = `${lineupName.toLowerCase().replace(/\s+/g, "-")}-kadrosu.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Görsel dışa aktarılamadı:", err);
      });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      
      {/* LEFT PANEL: Controls, Formations, Saved Lineups */}
      <div className="space-y-6 lg:col-span-1">
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-500" />
            Kadro Ayarları
          </h2>

          {/* Formation Selector */}
          <FormationSelector />

          {/* Kit Template Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Forma Şablonu
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "yellow-red", label: "GS", colors: ["#eab308", "#b91c1c"] },
                { id: "yellow-blue", label: "FB", colors: ["#eab308", "#1e3a8a"] },
                { id: "black-white", label: "BJK", colors: ["#ffffff", "#09090b"] },
                { id: "claret-blue", label: "TS", colors: ["#0284c7", "#7f1d1d"] },
                { id: "white", label: "Beyaz", colors: ["#ffffff"] },
                { id: "red", label: "Kırmızı", colors: ["#dc2626"] },
                { id: "blue", label: "Mavi", colors: ["#2563eb"] },
                { id: "red-black", label: "ACM", colors: ["#dc2626", "#09090b"] },
              ].map((kit) => (
                <button
                  key={kit.id}
                  onClick={() => setKitStyle(kit.id)}
                  className={`relative p-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:bg-slate-900/60 ${
                    kitStyle === kit.id
                      ? "border-emerald-500 bg-slate-900/80"
                      : "border-slate-800 bg-slate-950/40"
                  }`}
                  title={kit.label}
                >
                  <div className="w-6 h-6 flex rounded overflow-hidden border border-slate-800">
                    {kit.colors.length === 2 ? (
                      <>
                        <div className="w-1/2" style={{ backgroundColor: kit.colors[0] }} />
                        <div className="w-1/2" style={{ backgroundColor: kit.colors[1] }} />
                      </>
                    ) : (
                      <div className="w-full" style={{ backgroundColor: kit.colors[0] }} />
                    )}
                  </div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">{kit.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lineup Name Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Kadro Adı
            </label>
            <input
              type="text"
              value={lineupName}
              onChange={(e) => setLineupName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Save & Reset Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleSaveLineup}
              disabled={isSaving}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2 px-4 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Kaydediliyor..." : "Kaydet"}
            </button>
            
            <button
              onClick={resetLineup}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg py-2 px-3 text-sm font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all"
              title="Kadroyu Sıfırla"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {saveMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold ${
                saveMessage.type === "success"
                  ? "bg-emerald-950/50 border border-emerald-800 text-emerald-400"
                  : "bg-red-950/50 border border-red-800 text-red-400"
              }`}
            >
              {saveMessage.text}
            </div>
          )}

          <hr className="border-slate-800" />

          {/* Load Lineup Dropdown */}
          {savedLineups.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Kayıtlı Kadrolar
              </label>
              <select
                value={selectedSavedLineupId}
                onChange={(e) => handleLoadSavedLineup(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
              >
                <option value="" disabled>
                  Bir kadro seçip yükle...
                </option>
                {savedLineups.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.formation})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/40 border border-slate-800 text-xs text-slate-400 leading-relaxed space-y-2">
          <div className="font-bold text-slate-200">💡 Kadro Nasıl Kurulur?</div>
          <div>1. Sahada yerleştirmek istediğiniz pozisyon slotuna (artı butonu veya forma kartı) tıklayın.</div>
          <div>2. Açılan pencerede dilediğiniz oyuncuyu ismiyle aratarak bulun ve seçin.</div>
          <div>3. Eğer aradığınız oyuncu veritabanında yoksa, anında <strong>Yeni Oyuncu Oluştur</strong> butonuna basıp kendiniz ekleyebilirsiniz.</div>
        </div>
      </div>

      {/* CENTER & RIGHT PANEL: Pitch field display */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-slate-300">
              Formasyon: <strong className="text-emerald-400">{formation}</strong>
            </span>
          </div>
          
          <button
            onClick={handleExportPng}
            className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 rounded-lg py-1.5 px-3 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Kadroyu İndir (PNG)
          </button>
        </div>

        {/* SVG pitch with player tokens */}
        <Field squadPlayers={squadPlayers} onSlotAssign={handleSlotAssign} />

        <div className="text-center text-xs text-slate-500">
          * Oyuncu formalarını sürükleyip bırakarak pozisyonlarını kişiselleştirebilirsiniz.
        </div>
      </div>

      {/* SEARCH AND SELECT DIALOG (MODAL) */}
      {activeSlotId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-100 flex items-center gap-2">
                <span>{showCustomForm ? "Yeni Oyuncu Ekle" : "Oyuncu Arama:"}</span>
                <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-xs uppercase font-bold text-[10px]">
                  {slots.find((s) => s.id === activeSlotId)?.roleLabel}
                </span>
              </h3>
              <button
                onClick={() => setActiveSlotId(null)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Custom Form or Search List */}
            {showCustomForm ? (
              /* INLINE CUSTOM PLAYER CREATION FORM */
              <form onSubmit={handleCreateCustomPlayer} className="p-5 flex-1 flex flex-col justify-between overflow-y-auto space-y-4">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider block">Oyuncu Adı</label>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Örn: Noah Saviolo"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider block">Pozisyon</label>
                      <select
                        value={customPosition}
                        onChange={(e) => setCustomPosition(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Goalkeeper">Kaleci</option>
                        <option value="Defender">Defans</option>
                        <option value="Midfielder">Orta Saha</option>
                        <option value="Offence">Forvet / Ofans</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-450 uppercase tracking-wider block">Derece (Rating)</label>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={customRating}
                        onChange={(e) => setCustomRating(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  {customError && (
                    <div className="text-xs font-bold text-red-500 bg-red-950/20 border border-red-900/40 p-2.5 rounded-lg">
                      {customError}
                    </div>
                  )}
                </div>

                <div className="pt-4 flex gap-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-4 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Geri Dön
                  </button>
                  <button
                    type="submit"
                    disabled={customLoading}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 px-4 rounded-lg text-sm font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {customLoading ? "Ekleniyor..." : "Oluştur ve Ekle"}
                  </button>
                </div>
              </form>
            ) : (
              /* STANDARD SEARCH RESULTS LIST */
              <>
                {/* Live Search Input */}
                <div className="p-4 bg-slate-950/20 border-b border-slate-850">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Oyuncu ara (örn: Osimhen, Saviolo, Mbappe)..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Modal Results Content */}
                <div className="p-4 overflow-y-auto flex-1 space-y-2 max-h-[50vh] custom-scrollbar">
                  {searchLoading ? (
                    <div className="text-center py-8 text-slate-500 text-sm flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                      Aranıyor...
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="text-center py-8 space-y-4">
                      <div className="text-slate-500 text-sm">
                        {searchQuery ? `"${searchQuery}" isminde oyuncu bulunamadı.` : "Aramak istediğiniz oyuncunun ismini yazın."}
                      </div>
                      {searchQuery && (
                        <button
                          onClick={() => {
                            setCustomName(searchQuery);
                            setShowCustomForm(true);
                          }}
                          className="mx-auto bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-750 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:scale-103 transition-transform"
                        >
                          <Plus className="w-4 h-4" />
                          &quot;{searchQuery}&quot; İsminde Oyuncu Oluştur
                        </button>
                      )}
                    </div>
                  ) : (
                    searchResults.map((player) => {
                      const isAssigned = assignedPlayerIds.includes(player.id);
                      return (
                        <button
                          key={player.id}
                          disabled={isAssigned}
                          onClick={() => handlePlayerSelect(player.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left ${
                            isAssigned
                              ? "bg-slate-950/20 border-slate-900 opacity-50 cursor-not-allowed"
                              : "bg-slate-950/40 hover:bg-slate-800 border-slate-800 hover:border-emerald-600/40 cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Jersey styleName={kitStyle} className="w-8 h-8 flex-shrink-0" />
                            <div>
                              <div className="font-semibold text-slate-200">{player.name}</div>
                              <div className="text-xs text-slate-400 uppercase">{player.position}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {isAssigned && (
                              <span className="text-[10px] text-emerald-500 font-bold uppercase">Kadroda</span>
                            )}
                            <div className="w-8 h-8 rounded-lg bg-emerald-950/50 flex items-center justify-center font-bold text-emerald-400 text-sm">
                              {player.rating}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/30 flex justify-between items-center">
                  <button
                    onClick={() => {
                      setCustomName(searchQuery);
                      setShowCustomForm(true);
                    }}
                    className="text-xs text-emerald-500 hover:text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    + Özel Oyuncu Oluştur
                  </button>
                  <button
                    onClick={() => setActiveSlotId(null)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg py-2 px-4 text-xs font-semibold cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
