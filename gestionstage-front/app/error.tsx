'use client';

export default function RouteError({reset}:{reset:()=>void}) {
  return <section className="max-w-4xl mx-auto px-6 pt-32 pb-24 min-h-[60vh] text-center space-y-5" role="alert">
    <h1 className="font-heading text-3xl font-bold">Cette page n’a pas pu se charger.</h1><p>Vérifiez votre connexion et relancez le chargement.</p>
    <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white font-semibold" onClick={reset}>Réessayer</button>
  </section>;
}
