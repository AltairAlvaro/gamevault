import Image from "next/image";
import { notFound } from "next/navigation";
import { games } from "@/lib/games";
import { gameItems } from "@/lib/gameItems";
import { Badge } from "@/components/ui/Badge";
import { GameDetailClient } from "@/components/GameDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GameDetailPage({ params }: PageProps) {
  const { id } = await params;
  const game = games.find((g) => g.id === id);
  if (!game) notFound();

  const items = gameItems[id] ?? [];

  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Hero */}
      <div className="relative h-48 sm:h-64 overflow-hidden">
        {game.detailImage && (
          <Image
            src={game.detailImage}
            alt={game.name}
            fill
            className="object-cover blur-xl scale-110 opacity-30"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/40 to-zinc-950" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative pb-20">
        {/* Game header */}
        <div className="flex items-end gap-4 mb-8">
          <div className="relative h-24 w-24 rounded-xl overflow-hidden border-2 border-zinc-700 shrink-0">
            <Image src={game.image} alt={game.name} fill className="object-cover" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">
              Beranda / {game.name}
            </p>
            <h1 className="text-2xl font-bold text-zinc-50 tracking-tight">{game.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge category={game.category}>{game.category}</Badge>
              <span className="text-xs text-zinc-500">{game.publisher}</span>
            </div>
          </div>
        </div>

        <GameDetailClient
          game={game}
          items={items}
        />
      </div>
    </main>
  );
}
