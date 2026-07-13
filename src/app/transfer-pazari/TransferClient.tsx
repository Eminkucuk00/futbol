"use client";

import React, { useState } from "react";
import { Player, Transfer, Team } from "@prisma/client";
import { PlayerLink } from "@/components/players/PlayerLink";
import { Euro, ArrowUpDown, ShoppingCart, ShieldAlert, Tag, Search, Plus, List } from "lucide-react";

interface ListedTransfer extends Transfer {
  player: Player;
  fromTeam: Team | null;
}

interface TransferClientProps {
  listedTransfers: ListedTransfer[];
  myTeam: Team & { players: Player[] };
}

export default function TransferClient({ listedTransfers, myTeam }: TransferClientProps) {
  const [activeTab, setActiveTab] = useState<"market" | "sell">("market");
  
  // Market filters
  const [searchQuery, setSearchQuery] = useState("");
  
  // Sell state
  const [selectedPlayerToSell, setSelectedPlayerToSell] = useState<Player | null>(null);
  const [sellPrice, setSellPrice] = useState("");
  const [sellLoading, setSellLoading] = useState(false);
  const [sellError, setSellError] = useState<string | null>(null);

  // Buy state
  const [buyLoadingId, setBuyLoadingId] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Filter listed players
  const filteredTransfers = listedTransfers.filter((t) => {
    // Hide our own listed players from the "Buy" list to keep it clean, though they are filterable
    const notMine = t.fromTeamId !== myTeam.id;
    const matchesSearch = t.player.name.toLowerCase().includes(searchQuery.toLowerCase());
    return notMine && matchesSearch;
  });

  // Handle Buy Player
  const handleBuy = async (playerId: string) => {
    setBuyLoadingId(playerId);
    setGeneralError(null);

    try {
      const response = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId,
          action: "buy",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Satın alma başarısız.");

      // Success, reload page
      window.location.reload();
    } catch (err: any) {
      setGeneralError(err.message || "Bir hata oluştu.");
    } finally {
      setBuyLoadingId(null);
    }
  };

  // Handle List Player for Sale
  const handleSellSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayerToSell) return;

    setSellLoading(true);
    setSellError(null);

    try {
      const response = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId: selectedPlayerToSell.id,
          action: "list",
          price: Number(sellPrice),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Satışa çıkarma başarısız.");

      // Success, reload page
      window.location.reload();
    } catch (err: any) {
      setSellError(err.message || "Bir hata oluştu.");
    } finally {
      setSellLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Overview stats */}
      <div className="p-4 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/50 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
            <Euro className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Kulübünüzün Bütçesi</div>
            <div className="text-xl font-black text-emerald-400">
              €{(Number(myTeam.budget) / 1000000).toFixed(1)}M
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("market")}
            className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "market"
                ? "bg-emerald-600 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Oyuncu Satın Al
          </button>
          <button
            onClick={() => setActiveTab("sell")}
            className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "sell"
                ? "bg-emerald-600 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Oyuncularımı Sat
          </button>
        </div>
      </div>

      {generalError && (
        <div className="p-3 bg-red-950/50 border border-red-800 text-red-400 rounded-lg text-xs font-semibold flex items-center gap-2 max-w-md">
          <ShieldAlert className="w-4 h-4" />
          <span>{generalError}</span>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB: MARKETPLACE (BUY PLAYERS) */}
      {/* ---------------------------------------------------- */}
      {activeTab === "market" && (
        <div className="space-y-6">
          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pazardaki oyuncuları ara..."
              className="w-full bg-slate-900 border border-slate-850 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {filteredTransfers.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              Transfer pazarında şu anda satılık oyuncu bulunmuyor.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredTransfers.map((t) => {
                const canAfford = Number(myTeam.budget) >= Number(t.price);
                return (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between space-y-4 shadow-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-800 border border-slate-750 flex-shrink-0 flex items-center justify-center relative shadow-inner">
                          {t.player.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img 
                              src={t.player.photoUrl} 
                              alt="" 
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
                            className="avatar-fallback absolute inset-0 w-full h-full flex items-center justify-center text-xs font-black text-slate-350 bg-gradient-to-br from-slate-800 to-slate-900 uppercase"
                            style={{ display: t.player.photoUrl ? "none" : "flex" }}
                          >
                            {t.player.name.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("")}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-slate-100">{t.player.name}</div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            {t.player.position}
                          </div>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-emerald-950/50 flex items-center justify-center font-bold text-emerald-400 text-sm border border-emerald-900/40">
                        {t.player.rating}
                      </div>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <div>Yaş: <strong className="text-slate-200">{t.player.age}</strong></div>
                      <div>Satan Kulüp: <strong className="text-slate-200">{t.fromTeam?.name || "Serbest Pool"}</strong></div>
                    </div>

                    <div className="flex justify-between items-end border-t border-slate-950/60 pt-3">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Satış Fiyatı</div>
                        <div className="font-extrabold text-emerald-400 text-sm">
                          €{(Number(t.price) / 1000000).toFixed(1)}M
                        </div>
                      </div>

                      <button
                        onClick={() => handleBuy(t.player.id)}
                        disabled={buyLoadingId !== null || !canAfford}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          canAfford
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                            : "bg-slate-800 text-slate-500 cursor-not-allowed"
                        }`}
                      >
                        {buyLoadingId === t.player.id ? "Alınıyor..." : canAfford ? "Satın Al" : "Bütçe Yetersiz"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB: SELL SQUAD PLAYERS */}
      {/* ---------------------------------------------------- */}
      {activeTab === "sell" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Squad list to select */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Satılık İlanı Verebileceğiniz Oyuncular</h3>
            
            {myTeam.players.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm bg-slate-905 border border-slate-900 rounded-2xl">
                Takımınızda satılacak oyuncu bulunmuyor.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {myTeam.players.map((p) => {
                  const isAlreadyListed = listedTransfers.some(
                    (t) => t.playerId === p.id && t.status === "listed"
                  );
                  return (
                    <div
                      key={p.id}
                      className={`p-4 rounded-xl border flex justify-between items-center ${
                        isAlreadyListed
                          ? "bg-emerald-950/10 border-emerald-900/40 opacity-70"
                          : "bg-slate-900/60 border-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-805 border border-slate-750 flex-shrink-0 flex items-center justify-center relative shadow-inner">
                          {p.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img 
                              src={p.photoUrl} 
                              alt="" 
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
                            className="avatar-fallback absolute inset-0 w-full h-full flex items-center justify-center text-xs font-black text-slate-350 bg-gradient-to-br from-slate-800 to-slate-900 uppercase"
                            style={{ display: p.photoUrl ? "none" : "flex" }}
                          >
                            {p.name.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("")}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-slate-200">{p.name}</div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">{p.position}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-[9px] text-slate-500 uppercase">Piyasa Değeri</div>
                          <div className="text-xs font-bold text-emerald-400">
                            €{(Number(p.marketValue) / 1000000).toFixed(1)}M
                          </div>
                        </div>
                        {isAlreadyListed ? (
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900/40 rounded px-2 py-1 font-bold uppercase">
                            Satılıkta
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedPlayerToSell(p);
                              setSellPrice(p.marketValue.toString());
                              setSellError(null);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg p-1.5 text-xs font-bold transition-all cursor-pointer"
                            title="Satışa Çıkar"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sell Form Panel */}
          <div className="lg:col-span-1">
            <div className="p-5 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-emerald-500" />
                Oyuncu Satış Paneli
              </h3>

              {selectedPlayerToSell ? (
                <form onSubmit={handleSellSubmit} className="space-y-4">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-800 border border-slate-750 flex-shrink-0 flex items-center justify-center relative shadow-inner">
                      {selectedPlayerToSell.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={selectedPlayerToSell.photoUrl} 
                          alt="" 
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
                        className="avatar-fallback absolute inset-0 w-full h-full flex items-center justify-center text-[8px] font-black text-slate-350 bg-slate-850 uppercase"
                        style={{ display: selectedPlayerToSell.photoUrl ? "none" : "flex" }}
                      >
                        {selectedPlayerToSell.name.trim().split(/\s+/).map(n => n[0]).slice(0, 2).join("")}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-100">{selectedPlayerToSell.name}</div>
                      <div className="text-[9px] text-slate-500 uppercase">{selectedPlayerToSell.position}</div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                      Satış Fiyatı (€)
                    </label>
                    <input
                      type="number"
                      required
                      value={sellPrice}
                      onChange={(e) => setSellPrice(e.target.value)}
                      placeholder="Fiyat girin (örn. 50000000)"
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-[10px] text-slate-550 block">
                      * Önerilen Piyasa Değeri:{" "}
                      <strong className="text-emerald-400">
                        €{(Number(selectedPlayerToSell.marketValue) / 1000000).toFixed(1)}M
                      </strong>
                    </span>
                  </div>

                  {sellError && (
                    <div className="p-2 bg-red-950/50 border border-red-800 text-red-400 rounded-lg text-xs font-semibold">
                      {sellError}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={sellLoading}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                    >
                      {sellLoading ? "İlan Veriliyor..." : "İlanı Yayınla"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPlayerToSell(null)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      İptal
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">
                  Lütfen sol listeden satışa çıkarmak istediğiniz oyuncunun yanındaki "+" butonuna tıklayın.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
