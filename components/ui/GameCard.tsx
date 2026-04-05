"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { type Game } from "@/types";
import { Badge } from "./Badge";

interface GameCardProps {
  game: Game;
  size?: "sm" | "md" | "lg";
}

export function GameCard({ game, size = "md" }: GameCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const heightClass = size === "lg" ? "h-64" : size === "sm" ? "h-36" : "h-48";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mouse-x", `${x}%`);
    el.style.setProperty("--mouse-y", `${y}%`);

    // Subtle 3D tilt
    const tiltX = ((e.clientY - rect.top - rect.height / 2) / rect.height) * -8;
    const tiltY = ((e.clientX - rect.left - rect.width / 2) / rect.width) * 8;
    el.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <Link href={`/game/${game.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="spotlight-card rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden transition-all duration-300 ease-out hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/10 group"
        style={{ willChange: "transform", transition: "transform 0.15s ease-out, border-color 0.3s, box-shadow 0.3s" }}
      >
        {/* Image */}
        <div className={`relative ${heightClass} overflow-hidden`}>
          <Image
            src={game.image}
            alt={game.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-transparent to-transparent" />
          <div className="absolute top-2 left-2 z-10">
            <Badge category={game.category}>{game.category}</Badge>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 relative z-10">
          <p className="text-sm font-semibold text-zinc-50 line-clamp-1 group-hover:text-blue-300 transition-colors">
            {game.name}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">{game.publisher}</p>
        </div>
      </div>
    </Link>
  );
}
