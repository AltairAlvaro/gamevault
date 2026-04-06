"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Flame, Zap, Shield } from "lucide-react";
import { type Game } from "@/types";
import { GameCard } from "@/components/ui/GameCard";
import { Button } from "@/components/ui/Button";

const CATEGORIES = ["Semua", "Top Up Games", "Pulsa & Dana", "Voucher"];

const BANNERS = [
  {
    id: 1,
    image: "/roblox1.webp",
    title: "DISKON ROBLOX SETIAP HARI",
    subtitle: "Gunakan kode: PROMOROBLOX",
    badge: "DISKON 3K",
  },
  {
    id: 2,
    image: "/roblox2.jpg",
    title: "MOBILE LEGENDS DIAMOND MURAH",
    subtitle: "Proses instan, bayar mudah",
    badge: "TERLARIS",
  },
  {
    id: 3,
    image: "/FF.jpeg",
    title: "FREE FIRE DIAMOND HEMAT",
    subtitle: "Harga terbaik setiap hari",
    badge: "HOT DEAL",
  },
];

const MARQUEE_ITEMS = [
  "Mobile Legends", "Free Fire", "PUBG Mobile", "Genshin Impact",
  "Roblox", "Valorant", "Honor of Kings", "Arena of Valor",
  "Delta Force", "Call of Duty Mobile",
];

const FEATURES = [
  { icon: Zap, title: "Instan 24/7", desc: "Top up diproses otomatis" },
  { icon: Shield, title: "Aman & Terpercaya", desc: "Transaksi terenkripsi" },
  { icon: Flame, title: "Harga Terbaik", desc: "Lebih murah dari toko lain" },
];

interface HomepageClientProps {
  games: Game[];
}

export function HomepageClient({ games }: HomepageClientProps) {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [showAll, setShowAll] = useState(false);

  // Auto-slide banner
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % BANNERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const categoryFilteredGames =
    activeCategory === "Semua" || activeCategory === "Top Up Games"
      ? games
      : games.filter((g) => g.category === activeCategory);

  const visibleGames = showAll
    ? categoryFilteredGames
    : categoryFilteredGames.slice(0, 12);

  return (
    <>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-8 items-center min-h-[360px]">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="inline-flex items-center gap-2 w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
              <Flame size={12} className="animate-pulse" />
              Top-up terpercaya sejak 2024
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-zinc-50 tracking-tight leading-none">
              Top Up Instan,<br />
              <span className="text-blue-400">Harga Terbaik</span>
            </h1>
            <p className="text-zinc-400 text-base leading-relaxed max-w-md">
              Top-up game favoritmu dengan cepat dan aman. Harga kompetitif, proses otomatis 24/7.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button size="lg" onClick={() => document.getElementById("game-grid")?.scrollIntoView({ behavior: "smooth" })}>
                Mulai Top Up
              </Button>
              <Button variant="outline" size="lg" onClick={() => document.getElementById("game-grid")?.scrollIntoView({ behavior: "smooth" })}>
                Lihat Semua Game
              </Button>
            </div>
            {/* Feature pills */}
            <div className="flex gap-4 flex-wrap pt-2">
              {FEATURES.map(({ icon: Icon, title }) => (
                <div key={title} className="flex items-center gap-2 text-xs text-zinc-400">
                  <Icon size={14} className="text-blue-400 shrink-0" />
                  <span>{title}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Banner Carousel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-2xl overflow-hidden h-64 lg:h-80 border border-zinc-800"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0"
              >
                <Image
                  src={BANNERS[currentBanner].image}
                  alt={BANNERS[currentBanner].title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/80 via-zinc-950/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-block rounded-full bg-blue-500 px-2.5 py-0.5 text-xs font-bold text-white mb-2">
                    {BANNERS[currentBanner].badge}
                  </span>
                  <p className="text-white font-bold text-lg leading-tight">
                    {BANNERS[currentBanner].title}
                  </p>
                  <p className="text-zinc-300 text-sm">{BANNERS[currentBanner].subtitle}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            {BANNERS.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentBanner((p) => (p - 1 + BANNERS.length) % BANNERS.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-950/60 text-zinc-50 hover:bg-zinc-950 transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentBanner((p) => (p + 1) % BANNERS.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-950/60 text-zinc-50 hover:bg-zinc-950 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
            {/* Dot indicators */}
            {BANNERS.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {BANNERS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentBanner(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentBanner ? "w-6 bg-blue-500" : "w-1.5 bg-white/40"
                    }`}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Marquee */}
      <div className="border-y border-zinc-800 bg-blue-500/5 overflow-hidden py-3">
        <motion.div
          className="flex gap-8 whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="text-sm text-zinc-400 flex items-center gap-2 shrink-0">
              <span className="h-1 w-1 rounded-full bg-blue-500 inline-block" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Game Grid */}
      <section id="game-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Section heading */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-zinc-50 tracking-tight">
            {activeCategory === "Semua" ? "Semua Produk" : activeCategory}
          </h2>
          <span className="text-xs text-zinc-500 font-mono">{categoryFilteredGames.length} produk</span>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 mb-8 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "text-blue-400"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
              }`}
            >
              {cat}
              {activeCategory === cat && (
                <motion.div
                  layoutId="category-underline"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-blue-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Bento Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.07 } },
            hidden: {},
          }}
        >
          {visibleGames.map((game, index) => (
            <motion.div
              key={game.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
              }}
              className={index === 0 ? "sm:col-span-2" : ""}
            >
              <GameCard game={game} size={index === 0 ? "lg" : "md"} />
            </motion.div>
          ))}
        </motion.div>

        {/* Empty state */}
        {categoryFilteredGames.length === 0 && (
          <div className="text-center py-16">
            <p className="text-zinc-500 text-sm">Belum ada produk di kategori ini</p>
          </div>
        )}

        {/* Show more */}
        {!showAll && categoryFilteredGames.length > 12 && (
          <div className="flex justify-center mt-8">
            <Button variant="outline" onClick={() => setShowAll(true)}>
              Tampilkan {categoryFilteredGames.length - 12} Game Lainnya
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
