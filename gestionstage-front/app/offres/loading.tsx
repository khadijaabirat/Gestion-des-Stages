export default function Loading() {
  return <main className="max-w-4xl mx-auto px-6 pt-32 pb-24 min-h-[60vh] text-center space-y-5" role="status">
    <div className="font-bold text-primary">Chargement des offres…</div>
    <div className="rounded-2xl bg-surface-container-lowest mt-6 p-7 motion-safe:animate-pulse" aria-hidden>
      <div className="h-8 w-3/4 rounded-lg bg-surface-container"/>
      <div className="mt-5 h-4 w-2/3 rounded-lg bg-surface-container"/>
      <div className="mt-5 h-4 w-1/3 rounded-lg bg-surface-container"/>
    </div>
  </main>;
}
