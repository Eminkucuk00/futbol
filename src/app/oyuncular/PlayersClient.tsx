"use client";

import React, { useState } from "react";
import { Player } from "@prisma/client";
import { PlayerLink } from "@/components/players/PlayerLink";
import { PlayerAvatar } from "@/components/players/PlayerAvatar";
import { positionToTurkish } from "@/lib/utils";
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface PlayersClientProps {
  players: Player[];
}

export default function PlayersClient({ players }: PlayersClientProps) {
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("RATING_DESC");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Filtering logic
  const filteredPlayers = players.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(search.toLowerCase());
    
    const matchesPosition =
      positionFilter === "ALL" ||
      player.position.toLowerCase() === positionFilter.toLowerCase() ||
      // Handle Offence/Forward naming discrepancies
      (positionFilter === "OFFENCE" && (player.position.toUpperCase() === "OFFENCE" || player.position.toUpperCase() === "FORWARD"));

    return matchesSearch && matchesPosition;
  });

  // Sorting logic
  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    switch (sortBy) {
      case "RATING_DESC":
        return b.rating - a.rating;
      case "RATING_ASC":
        return a.rating - b.rating;
      case "VALUE_DESC":
        return Number(b.marketValue) - Number(a.marketValue);
      case "VALUE_ASC":
        return Number(a.marketValue) - Number(b.marketValue);
      case "AGE_DESC":
        return b.age - a.age;
      case "AGE_ASC":
        return a.age - b.age;
      case "NAME_ASC":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {/* Search and Filter bar */}
      <div className="p-4 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Oyuncu ara..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-650 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Position Select */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">Tüm Mevkiler</option>
            <option value="Goalkeeper">Kaleci</option>
            <option value="Defender">Defans</option>
            <option value="Midfielder">Orta Saha</option>
            <option value="OFFENCE">Forvet</option>
          </select>
        </div>

        {/* Sort By Select */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="RATING_DESC">Derece: Yüksekten Düşüğe</option>
            <option value="RATING_ASC">Derece: Düşükten Yükseğe</option>
            <option value="VALUE_DESC">Değer: Yüksekten Düşüğe</option>
            <option value="VALUE_ASC">Değer: Düşükten Yükseğe</option>
            <option value="AGE_DESC">Yaş: Büyükten Küçüğe</option>
            <option value="AGE_ASC">Yaş: Küçükten Büyüğe</option>
            <option value="NAME_ASC">İsim: A - Z</option>
          </select>
        </div>
      </div>

      {/* Players List Grid */}
      {(() => {
        const totalPages = Math.ceil(sortedPlayers.length / ITEMS_PER_PAGE);
        const paginatedPlayers = sortedPlayers.slice(
          (currentPage - 1) * ITEMS_PER_PAGE,
          currentPage * ITEMS_PER_PAGE
        );

        return sortedPlayers.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            Arama kriterlerine uygun oyuncu bulunamadı.
          </div>
        ) : (
          <>
            {/* Results count */}
            <div className="text-xs text-slate-500 font-semibold">
              {sortedPlayers.length} oyuncu bulundu — Sayfa {currentPage}/{totalPages}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {paginatedPlayers.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/20 transition-all flex flex-col justify-between space-y-4 shadow-lg hover:shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <PlayerAvatar name={p.name} photoUrl={p.photoUrl} size="md" />
                  <div>
                    <Link href={`/oyuncular/${p.id}`} className="font-bold text-slate-100 hover:text-emerald-400 transition-colors">
                      {p.name}
                    </Link>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">{positionToTurkish(p.position)}</div>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-950/50 flex items-center justify-center font-bold text-emerald-400 text-sm border border-emerald-900/40">
                  {p.rating}
                </div>
              </div>

              {/* Stats & Value */}
              <div className="grid grid-cols-2 gap-2 text-xs py-2 border-t border-b border-slate-950/60 text-slate-400">
                <div>
                  Yaş: <strong className="text-slate-350">{p.age}</strong>
                </div>
                <div>
                  Gol/Ast: <strong className="text-slate-350">{p.goals}/{p.assists}</strong>
                </div>
                <div className="col-span-2 truncate">
                  Sözleşme: <strong className="text-slate-350">{p.contractUntil ? new Date(p.contractUntil).toLocaleDateString("tr-TR") : "Belirsiz"}</strong>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="text-xs">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Değeri</div>
                  <div className="font-extrabold text-emerald-400 text-sm">
                    €{(Number(p.marketValue) / 1000000).toFixed(1)}M
                  </div>
                </div>
                <PlayerLink player={p} className="text-xs text-slate-450 hover:text-emerald-400" />
              </div>
            </div>
          ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 pt-4">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg py-2 px-3 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Önceki
                </button>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let page: number;
                    if (totalPages <= 7) {
                      page = i + 1;
                    } else if (currentPage <= 4) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      page = totalPages - 6 + i;
                    } else {
                      page = currentPage - 3 + i;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                          currentPage === page
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg py-2 px-3 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Sonraki
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}
