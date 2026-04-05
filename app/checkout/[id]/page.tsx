"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ChevronRight, Copy, Home } from "lucide-react";
import { games } from "@/lib/games";
import { gameItems } from "@/lib/gameItems";
import { Button } from "@/components/ui/Button";

type Step = "confirm" | "payment" | "status";

const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS", desc: "Scan QR dari semua e-wallet" },
  { id: "transfer", label: "Transfer Bank", desc: "BCA, Mandiri, BNI, BRI" },
  { id: "dana", label: "DANA", desc: "Bayar via akun DANA" },
  { id: "gopay", label: "GoPay", desc: "Bayar via GoPay" },
  { id: "ovo", label: "OVO", desc: "Bayar via OVO" },
];

function generateOrderId() {
  const date = new Date();
  const yyyymmdd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ZS-${yyyymmdd}-${rand}`;
}

function CheckoutContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const gameId = params.id as string;
  const packageId = searchParams.get("package") ?? "";
  const username = searchParams.get("username") ?? "";
  const gameUserId = searchParams.get("gameUserId") ?? "";

  const game = games.find((g) => g.id === gameId);
  const allItems = gameItems[gameId] ?? [];
  const selectedItem = allItems.find((i) => i.id === packageId);

  const [step, setStep] = useState<Step>("confirm");
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [orderId] = useState(generateOrderId);
  const [copied, setCopied] = useState(false);

  if (!game || !selectedItem) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-400 mb-4">Pesanan tidak valid</p>
          <Link href="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </div>
      </div>
    );
  }

  const STEPS: { key: Step; label: string }[] = [
    { key: "confirm", label: "Konfirmasi" },
    { key: "payment", label: "Pembayaran" },
    { key: "status", label: "Status" },
  ];
  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const handlePay = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setStep("status");
  };

  const copyOrderId = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <main className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-lg mx-auto px-4">
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 ${i <= stepIndex ? "text-blue-400" : "text-zinc-600"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border ${i < stepIndex ? "bg-blue-500 border-blue-500 text-white" : i === stepIndex ? "border-blue-500 text-blue-400" : "border-zinc-700 text-zinc-600"}`}>
                  {i < stepIndex ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <ChevronRight size={16} className={`mx-1 ${i < stepIndex ? "text-blue-500" : "text-zinc-700"}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Confirm */}
          {step === "confirm" && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <h1 className="text-xl font-bold text-zinc-50">Konfirmasi Pesanan</h1>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-zinc-800 shrink-0">
                    <Image src={game.image} alt={game.name} fill className="object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-50">{game.name}</p>
                    <p className="text-sm text-zinc-400">{game.publisher}</p>
                  </div>
                </div>
                <hr className="border-zinc-800" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Username</span>
                    <span className="text-zinc-50 font-medium">{username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">User ID</span>
                    <span className="text-zinc-50 font-mono">{gameUserId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Nominal</span>
                    <span className="text-zinc-50 font-medium">{selectedItem.name}</span>
                  </div>
                  <hr className="border-zinc-800" />
                  <div className="flex justify-between text-base font-bold">
                    <span className="text-zinc-300">Total</span>
                    <span className="text-zinc-50 font-mono">Rp{selectedItem.price.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>
              <Button size="lg" className="w-full" onClick={() => setStep("payment")}>
                Lanjut ke Pembayaran
              </Button>
            </motion.div>
          )}

          {/* Step 2: Payment */}
          {step === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <h1 className="text-xl font-bold text-zinc-50">Pilih Pembayaran</h1>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPayment(method.id)}
                    className={`w-full flex items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ${selectedPayment === method.id ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/30" : "border-zinc-800 bg-zinc-900 hover:border-zinc-600"}`}
                  >
                    <div>
                      <p className="font-medium text-zinc-50 text-sm">{method.label}</p>
                      <p className="text-xs text-zinc-500">{method.desc}</p>
                    </div>
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${selectedPayment === method.id ? "border-blue-500" : "border-zinc-600"}`}>
                      {selectedPayment === method.id && (
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <div className="pt-2 space-y-2">
                <div className="flex justify-between text-sm px-1">
                  <span className="text-zinc-400">Total Bayar</span>
                  <span className="text-zinc-50 font-bold font-mono">Rp{selectedItem.price.toLocaleString("id-ID")}</span>
                </div>
                <Button
                  size="lg"
                  className="w-full"
                  loading={loading}
                  disabled={!selectedPayment}
                  onClick={handlePay}
                >
                  Bayar Sekarang
                </Button>
                <button
                  onClick={() => setStep("confirm")}
                  className="w-full text-sm text-zinc-500 hover:text-zinc-300 py-2 transition-colors"
                >
                  Kembali
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Status */}
          {step === "status" && (
            <motion.div
              key="status"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="text-center space-y-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 15 }}
                className="mx-auto h-20 w-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"
              >
                <CheckCircle size={40} className="text-emerald-400" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold text-zinc-50">Pesanan Berhasil!</h1>
                <p className="text-zinc-400 text-sm mt-1">
                  Pesanan kamu sedang diproses secara otomatis
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Order ID</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-zinc-50">{orderId}</span>
                    <button onClick={copyOrderId} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
                {copied && <p className="text-xs text-emerald-400 text-right">Disalin!</p>}
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Game</span>
                  <span className="text-zinc-50">{game.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Username</span>
                  <span className="text-zinc-50">{username}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Nominal</span>
                  <span className="text-zinc-50">{selectedItem.name}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 px-3 py-2">
                  <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  <span className="text-xs text-blue-300">Estimasi selesai: 1-5 menit</span>
                </div>
              </div>
              <Link href="/">
                <Button variant="outline" size="lg" className="w-full gap-2">
                  <Home size={16} />
                  Kembali ke Beranda
                </Button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
