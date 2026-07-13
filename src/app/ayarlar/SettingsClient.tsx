"use client";

import React, { useState } from "react";
import { Settings, Save, AlertCircle } from "lucide-react";

interface SettingsClientProps {
  initialName: string;
  initialTeamName: string;
}

export default function SettingsClient({ initialName, initialTeamName }: SettingsClientProps) {
  const [name, setName] = useState(initialName);
  const [teamName, setTeamName] = useState(initialTeamName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, teamName }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Güncelleme başarısız.");

      setSuccess(true);
      setTimeout(() => {
        window.location.reload(); // Reload to refresh navbar/headers
      }, 1000);
    } catch (err: any) {
      setError(err.message || "Beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md p-6 sm:p-8 rounded-2xl backdrop-blur-md bg-slate-900/60 border border-slate-800 shadow-2xl space-y-6">
      
      {/* Header */}
      <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
        <Settings className="w-5 h-5 text-emerald-500" />
        Profil ve Kulüp Ayarları
      </h2>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-950/50 border border-red-800 text-red-400 rounded-lg text-xs font-semibold">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 bg-emerald-950/50 border border-emerald-800 text-emerald-400 rounded-lg text-xs font-semibold">
          Ayarlar başarıyla kaydedildi! Sayfa yenileniyor...
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* User Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Teknik Direktör Adı
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Team Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Kulüp Adı
          </label>
          <input
            type="text"
            required
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg py-2.5 px-4 font-semibold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
        </button>
      </form>
    </div>
  );
}
