"use client";

import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateGameId, getGameConfig } from "@/lib/validators/gameId";

interface GameIdValidatorProps {
  gameSlug: string;
  requiresServerId: boolean;
  onValidated: (username: string, gameId: string, serverId: string | null) => void;
}

export function GameIdValidator({ gameSlug, requiresServerId, onValidated }: GameIdValidatorProps) {
  const config = getGameConfig(gameSlug);
  const [gameId, setGameId] = useState("");
  const [serverId, setServerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validatedUser, setValidatedUser] = useState<string | null>(null);

  // For "none" mode (pulsa/voucher), no validation needed - auto-validate on mount
  const isNoValidation = config.mode === "none";
  const showServerIdField = config.requiresServerId && config.mode === "numeric";

  // For pulsa/voucher, skip validation entirely
  if (isNoValidation) {
    // Auto-call onValidated once
    if (!validatedUser) {
      setTimeout(() => {
        setValidatedUser("—");
        onValidated("—", "—", null);
      }, 0);
    }
    return (
      <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2">
        <CheckCircle size={16} className="text-blue-400 shrink-0" />
        <span className="text-sm text-blue-300 font-medium">Tidak perlu verifikasi ID</span>
      </div>
    );
  }

  const handleValidate = async () => {
    setError("");
    setValidatedUser(null);
    setLoading(true);

    const result = await validateGameId(
      gameId,
      showServerIdField ? serverId : null,
      gameSlug
    );

    setLoading(false);

    if (result.valid && result.username) {
      setValidatedUser(result.username);
      onValidated(result.username, gameId, showServerIdField ? serverId : null);
    } else {
      setError(result.error ?? "Validasi gagal, coba lagi");
    }
  };

  return (
    <div className="space-y-3">
      <Input
        id="game-id"
        label={config.idLabel ?? "Game ID"}
        placeholder={config.idPlaceholder ?? "Masukkan ID kamu"}
        value={gameId}
        onChange={(e) => { setGameId(e.target.value); setError(""); setValidatedUser(null); }}
        error={error && !showServerIdField ? error : undefined}
        success={validatedUser ? `Akun: ${validatedUser}` : undefined}
        inputMode={config.mode === "numeric" ? "numeric" : "text"}
      />
      {showServerIdField && (
        <Input
          id="server-id"
          label={config.serverIdLabel ?? "Server ID / Zone"}
          placeholder={config.serverIdPlaceholder ?? "Masukkan Server ID"}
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
        Cek Username / ID
      </Button>
      {config.mode === "username-tag" && (
        <p className="text-xs text-zinc-500">
          Format: NamaAkun#TAG — contoh: PlayerName#1234
        </p>
      )}
    </div>
  );
}
