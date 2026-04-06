"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useGame } from "@/contexts/GameContext";
import { Search, X, Menu, User, LogOut, Receipt } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { href: "/?cat=top-up", label: "Top Up Games" },
  { href: "/?cat=pulsa", label: "Pulsa & Dana" },
  { href: "/?cat=voucher", label: "Voucher" },
  { href: "/orders", label: "Cek Transaksi" },
];

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { games } = useGame();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const filteredGames = searchTerm.trim()
    ? games.filter((g) =>
        g.name.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 6)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchTerm("");
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo zeno.jpeg"
              alt="zenostore.id"
              width={32}
              height={32}
              className="rounded-md"
            />
            <span className="font-bold text-zinc-50 text-lg tracking-tight hidden sm:block">
              zenostore<span className="text-blue-500">.id</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search + Auth */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div ref={searchRef} className="relative">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="p-2 rounded-lg text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
                aria-label="Cari game"
              >
                <Search size={18} />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-72 rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl shadow-black/40 overflow-hidden"
                  >
                    <div className="flex items-center gap-2 p-3 border-b border-zinc-800">
                      <Search size={16} className="text-zinc-500 shrink-0" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Cari game..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 bg-transparent text-sm text-zinc-50 placeholder:text-zinc-500 outline-none"
                      />
                      {searchTerm && (
                        <button onClick={() => setSearchTerm("")}>
                          <X size={14} className="text-zinc-500 hover:text-zinc-300" />
                        </button>
                      )}
                    </div>
                    {filteredGames.length > 0 && (
                      <ul className="py-1 max-h-64 overflow-y-auto">
                        {filteredGames.map((game) => (
                          <li key={game.id}>
                            <button
                              onClick={() => {
                                router.push(`/game/${game.id}`);
                                setSearchOpen(false);
                                setSearchTerm("");
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors text-left"
                            >
                              <Image
                                src={game.image}
                                alt={game.name}
                                width={32}
                                height={32}
                                className="rounded object-cover"
                              />
                              <div>
                                <p className="font-medium text-zinc-50">{game.name}</p>
                                <p className="text-xs text-zinc-500">{game.publisher}</p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {searchTerm && filteredGames.length === 0 && (
                      <p className="p-3 text-sm text-zinc-500">Game tidak ditemukan</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  <div className="h-7 w-7 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() ?? "U"}
                  </div>
                  <span className="hidden sm:block max-w-24 truncate">{user.name}</span>
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-11 w-44 rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl shadow-black/40 py-1 overflow-hidden"
                    >
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        <Receipt size={15} /> Pesanan Saya
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                      >
                        <User size={15} /> Profil
                      </Link>
                      <hr className="border-zinc-800 my-1" />
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:bg-zinc-800 transition-colors"
                      >
                        <LogOut size={15} /> Keluar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => router.push("/auth")}>
                  Masuk
                </Button>
                <Button variant="primary" size="sm" onClick={() => router.push("/auth?mode=register")}>
                  Daftar
                </Button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-zinc-800 bg-zinc-950 overflow-hidden"
          >
            <nav className="px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="flex gap-2 pt-2">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={() => { router.push("/auth"); setMobileOpen(false); }}>
                    Masuk
                  </Button>
                  <Button variant="primary" size="sm" className="flex-1" onClick={() => { router.push("/auth?mode=register"); setMobileOpen(false); }}>
                    Daftar
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
