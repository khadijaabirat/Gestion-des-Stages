import Link from 'next/link';

export default function NotFound() {
  return <main className="max-w-4xl mx-auto px-6 pt-32 pb-24 min-h-[60vh] text-center space-y-5"><div className="font-bold text-primary">Erreur 404</div>
    <h1 className="font-heading text-3xl font-bold">Page introuvable</h1><p>Le lien est incorrect ou le contenu n’est plus disponible.</p>
    <Link className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white font-semibold" href="/">Retour à l’accueil</Link>
  </main>;
}
