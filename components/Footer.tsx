"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Mail, MessageCircle } from "lucide-react";

// TikTok icon (lucide doesn't have TikTok, use custom SVG)
function TikTokIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.84 4.84 0 0 1-1.01-.06z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-16">
      {/* ==================== FOOTER SECTION ==================== */}
      {/* Footer Main Section with Background */}
      <div className="relative">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image src="/footer1.png" alt="Footer Background" fill className="object-cover" priority />
        </div>

        {/* Content */}
        <div className="relative z-10 bg-gradient-to-b from-transparent via-black/50 to-black/80">
          {/* Logo Section */}
          <div className="text-center py-16">
            <div className="flex flex-col items-center gap-4">
              <Image src="/logo zeno.jpeg" alt="zenostore.id Logo" width={60} height={60} className="rounded-xl object-contain" />
              <h2 className="text-white text-5xl font-bold tracking-wide">
                zeno<span className="text-blue-400">store.id</span>
              </h2>
            </div>
          </div>

          {/* Main Footer Content */}
          <div className="bg-zinc-900/95 border-t border-zinc-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* About Section */}
                <div className="lg:col-span-1">
                  <div className="flex items-center gap-2 mb-4">
                    <Image src="/logo zeno.jpeg" alt="zenostore.id" width={35} height={35} className="rounded-lg object-contain" />
                    <span className="text-white text-lg font-bold">
                      zeno<span className="text-blue-400">store.id</span>
                    </span>
                  </div>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    zenostore.id adalah tempat top up games yang aman, murah dan terpercaya. Proses cepat 1-3 Detik. Open 24 jam. Payment terlengkap. Jika ada kendala silahkan klik logo CS pada kanan bawah di website ini.
                  </p>

                  {/* Social Media Icons */}
                  <div className="flex items-center gap-3">
                    <a
                      href="https://instagram.com/zenostore.id"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg flex items-center justify-center hover:scale-110 transition-transform"
                      aria-label="Instagram zenostore.id"
                    >
                      <Instagram size={20} className="text-white" />
                    </a>
                    <a
                      href="https://tiktok.com/@zenostore.id"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-zinc-800 border border-zinc-700 rounded-lg flex items-center justify-center hover:scale-110 hover:border-zinc-500 transition-all"
                      aria-label="TikTok zenostore.id"
                    >
                      <TikTokIcon size={18} />
                    </a>
                    <a
                      href="mailto:support@zenostore.id"
                      className="w-10 h-10 bg-zinc-700 rounded-lg flex items-center justify-center hover:scale-110 transition-transform"
                      aria-label="Email zenostore.id"
                    >
                      <Mail size={20} className="text-white" />
                    </a>
                  </div>
                </div>

                {/* Peta Situs */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-4">Peta Situs</h3>
                  <ul className="space-y-3">
                    <li><Link href="/" className="text-zinc-400 hover:text-white transition-colors text-sm">Beranda</Link></li>
                    <li><Link href="/orders" className="text-zinc-400 hover:text-white transition-colors text-sm">Cek Transaksi</Link></li>
                    <li><Link href="#contact" className="text-zinc-400 hover:text-white transition-colors text-sm">Hubungi Kami</Link></li>
                    <li><Link href="#reviews" className="text-zinc-400 hover:text-white transition-colors text-sm">Ulasan</Link></li>
                  </ul>
                </div>

                {/* Dukungan */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-4">Dukungan</h3>
                  <ul className="space-y-3">
                    <li><a href="https://wa.me/6289532981872" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white transition-colors text-sm">Whatsapp</a></li>
                    <li><a href="https://instagram.com/zenostore.id" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white transition-colors text-sm">Instagram</a></li>
                    <li><a href="https://tiktok.com/@zenostore.id" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white transition-colors text-sm">TikTok</a></li>
                    <li><a href="mailto:support@zenostore.id" className="text-zinc-400 hover:text-white transition-colors text-sm">Email</a></li>
                  </ul>
                </div>

                {/* Legalitas */}
                <div>
                  <h3 className="text-white font-bold text-lg mb-4">Legalitas</h3>
                  <ul className="space-y-3">
                    <li><Link href="#privacy" className="text-zinc-400 hover:text-white transition-colors text-sm">Kebijakan Pribadi</Link></li>
                    <li><Link href="#terms" className="text-zinc-400 hover:text-white transition-colors text-sm">Syarat & Ketentuan</Link></li>
                  </ul>
                </div>
              </div>

              {/* Copyright */}
              <div className="mt-12 pt-8 border-t border-zinc-800 text-center">
                <p className="text-zinc-500 text-sm" suppressHydrationWarning>&copy; {new Date().getFullYear()} zenostore.id. All rights reserved.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Button */}
      <a
        href="https://wa.me/6289532981872"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 bg-blue-500 hover:bg-blue-400 text-white px-6 py-3 rounded-full shadow-lg hover:scale-110 transition-all flex items-center gap-2 z-50"
      >
        <MessageCircle size={20} />
        <span className="font-semibold">CHAT CS</span>
      </a>
    </footer>
  );
}
