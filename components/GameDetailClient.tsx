"use client";

import { useState } from "react";
import { type Game, type GameItem } from "@/types";
import { GameIdValidator } from "@/components/GameIdValidator";
import { PackageGrid } from "@/components/PackageGrid";

interface GameDetailClientProps {
  game: Game;
  items: GameItem[];
}

export function GameDetailClient({ game, items }: GameDetailClientProps) {
  const [validatedUsername, setValidatedUsername] = useState<string | null>(null);
  const [validatedGameId, setValidatedGameId] = useState("");
  const [validatedServerId, setValidatedServerId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
      {/* Left: ID Validation */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 h-fit">
        <h2 className="text-sm font-semibold text-zinc-50 mb-4">1. Masukkan Game ID</h2>
        <GameIdValidator
          gameSlug={game.id}
          requiresServerId={game.requiresServerId ?? false}
          onValidated={(username, gameId, serverId) => {
            setValidatedUsername(username);
            setValidatedGameId(gameId);
            setValidatedServerId(serverId);
          }}
        />
        {!validatedUsername && (
          <p className="mt-4 text-xs text-zinc-600">
            Username akan muncul otomatis setelah ID diverifikasi
          </p>
        )}
      </div>

      {/* Right: Package Grid */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-50 mb-4">2. Pilih Nominal</h2>
        {items.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-500 text-sm">Paket top-up belum tersedia</p>
          </div>
        ) : (
          <PackageGrid
            items={items}
            gameId={game.id}
            validatedUsername={validatedUsername}
            validatedGameId={validatedGameId}
            validatedServerId={validatedServerId}
          />
        )}
      </div>
    </div>
  );
}
