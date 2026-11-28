import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 md:grid-cols-2">
      <section className="hero-banner card md:col-span-2">
        <div className="hero-banner-content">
          <p className="hero-kicker">Diamond Casino</p>
          <h2 className="text-3xl font-extrabold">Welcome to the Night of Fortune</h2>
          <p className="mt-2 max-w-2xl text-slate-200">
            Spiele Slots und Roulette in deiner stylischen Demo-Casino-Welt mit Animationen, Profil und Leaderboard.
          </p>
          <Link href="/games/slots" className="mt-4 inline-block rounded-md bg-amber-300 px-4 py-2 font-bold text-slate-900">
            Jetzt spielen
          </Link>
        </div>
      </section>

      <section className="card hero-card">
        <h2 className="text-2xl font-bold">Willkommen</h2>
        <p className="muted mt-2">
          Das ist dein Demo-Casino mit virtuellem Guthaben, Slot Machine, Roulette, Profilstatistiken und Leaderboard.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Link href="/games/slots" className="hero-icon interactive-icon" aria-label="Zu Slots">
            🎰
            <span className="icon-tooltip">Slots</span>
          </Link>
          <Link href="/leaderboard" className="hero-icon interactive-icon" aria-label="Zum Leaderboard">
            💎
            <span className="icon-tooltip">Leaderboard</span>
          </Link>
          <Link href="/games/roulette" className="hero-icon interactive-icon" aria-label="Zu Roulette">
            🃏
            <span className="icon-tooltip">Roulette</span>
          </Link>
        </div>
      </section>
      <section className="card">
        <h2 className="text-2xl font-bold">Schnellstart</h2>
        <ul className="muted mt-2 list-disc space-y-1 pl-5">
          <li>Gehe zu Slots oder Roulette und setze Coins.</li>
          <li>Deine Daten werden lokal im Browser gespeichert.</li>
          <li>Im Profil siehst du Statistik und Spiel-Historie.</li>
        </ul>
      </section>
      <section className="card md:col-span-2">
        <h2 className="text-2xl font-bold">Casino Galerie</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Link href="/vip-lounge" className="image-tile tile-1" aria-label="Zur VIP Lounge">
            <span>VIP Lounge</span>
          </Link>
          <Link href="/games/roulette" className="image-tile tile-2" aria-label="Zur Roulette Hall">
            <span>Roulette Hall</span>
          </Link>
          <Link href="/games/slots" className="image-tile tile-3" aria-label="Zu Diamond Slots">
            <span>Diamond Slots</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
