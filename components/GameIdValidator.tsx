"use client";

import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateGameId } from "@/lib/validators/gameId";

interface GameIdValidatorProps {
  gameSlug: string;
  requiresServerId: boolean;
  onValidated: (username: string, gameId: string, serverId: string | null) => void;
}

export function GameIdValidator({ gameSlug, requiresServerId, onValidated }: GameIdValidatorProps) {
  const [gameId, setGameId] = useState("");
  const [serverId, setServerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validatedUser, setValidatedUser] = useState<string | null>(null);

  const handleValidate = async () => {
    setError("");
    setValidatedUser(null);
    setLoading(true);

    const result = await validateGameId(
      gameId,
      requiresServerId ? serverId : null,
      gameSlug
    );

    setLoading(false);

    if (result.valid && result.username) {
      setValidatedUser(result.username);
      onValidated(result.username, gameId, requiresServerId ? serverId : null);
    } else {
      setError(result.error ?? "Validasi gagal, coba lagi");
    }
  };

  return (
    <div className="space-y-3">
      <Input
        id="game-id"
        label="Game ID"
        placeholder="Masukkan User ID kamu"
        value={gameId}
        onChange={(e) => { setGameId(e.target.value); setError(""); setValidatedUser(null); }}
        error={error && !requiresServerId ? error : undefined}
        success={validatedUser ? `Username: ${validatedUser}` : undefined}
        inputMode="numeric"
      />
      {requiresServerId && (
        <Input
          id="server-id"
          label="Server ID / Zone"
          placeholder="Masukkan Server ID"
          value={serverId}
          onChange={(e) => { setServerId(e.target.value); setError(""); setValidatedUser(null); }}
          error={error ? error : undefined}
          inputMode="numeric"
        />
      )}
      {validatedUser && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
          <CheckCircle size={16} className="text-emerald-400 shrink-0" />
          <span className="text-sm text-emerald-300 font-medium">{validatedUser}</span>
        </div>
      )}
      <Button
        variant="outline"
        size="sm"
        loading={loading}
        onClick={handleValidate}
        disabled={!gameId.trim()}
        className="w-full"
      >
        Cek Username
      </Button>
    </div>
  );
}
