"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type GameItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { ShoppingCart } from "lucide-react";

interface PackageGridProps {
  items: GameItem[];
  gameId: string;
  validatedUsername: string | null;
  validatedGameId: string;
  validatedServerId: string | null;
}

export function PackageGrid({
  items,
  gameId,
  validatedUsername,
  validatedGameId,
  validatedServerId,
}: PackageGridProps) {
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const selected = items.find((i) => i.id === selectedItem);

  const handleBuy = () => {
    if (!selectedItem || !validatedUsername) return;
    const params = new URLSearchParams({
      package: selectedItem,
      username: validatedUsername,
      gameUserId: validatedGameId,
      ...(validatedServerId ? { serverId: validatedServerId } : {}),
    });
    router.push(`/checkout/${gameId}?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedItem(item.id)}
            className={`rounded-lg border p-3 text-left transition-all duration-200 ${
              selectedItem === item.id
                ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/50"
                : "border-zinc-800 bg-zinc-900 hover:border-zinc-600"
            }`}
          >
            {item.category && (
              <span className="text-xs text-blue-400 font-medium uppercase tracking-wide">
                {item.category}
              </span>
            )}
            <p className="text-sm font-semibold text-zinc-50 mt-1 line-clamp-2">{item.name}</p>
            <p className="text-base font-bold text-zinc-50 font-mono mt-2">
              Rp{item.price.toLocaleString("id-ID")}
            </p>
          </button>
        ))}
      </div>

      {/* Sticky bottom bar */}
      <div className="sticky bottom-4 pt-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/95 backdrop-blur p-4 flex items-center justify-between gap-4">
          <div>
            {selected ? (
              <>
                <p className="text-sm text-zinc-400">Dipilih:</p>
                <p className="text-sm font-semibold text-zinc-50">{selected.name}</p>
                <p className="text-lg font-bold text-zinc-50 font-mono">
                  Rp{selected.price.toLocaleString("id-ID")}
                </p>
              </>
            ) : (
              <p className="text-sm text-zinc-500">Pilih nominal top-up</p>
            )}
          </div>
          <Button
            size="lg"
            disabled={!selectedItem || !validatedUsername}
            onClick={handleBuy}
            className="shrink-0 flex items-center gap-2"
          >
            <ShoppingCart size={16} />
            Beli Sekarang
          </Button>
        </div>
      </div>
    </div>
  );
}
