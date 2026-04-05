import { games } from "@/lib/games";
import { HomepageClient } from "@/components/HomepageClient";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <HomepageClient games={games} />
      <Footer />
    </main>
  );
}
