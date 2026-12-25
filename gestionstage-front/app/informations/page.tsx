import Link from 'next/link';
import { ArrowRight, KeyRound, FileText, Eye } from 'lucide-react';

export const metadata = {
  title: 'Utilisation et aide au compte | NexusIntern',
  description: 'Comprendre les espaces étudiant et entreprise, les candidatures et les informations de profil sur NexusIntern.',
};

export default function InformationPage() {
  return <main className="mx-auto w-full max-w-3xl px-6 pt-36 pb-20 space-y-8">
    <p className="font-mono text-xs text-primary font-bold uppercase tracking-wider">Centre d’aide</p>
    <h1 className="font-heading font-extrabold text-4xl tracking-tight">Votre compte NexusIntern</h1>
    <section id="acces" className="glass-panel rounded-3xl p-6 space-y-4">
      <KeyRound aria-hidden="true" className="text-secondary"/>
      <h2 className="font-heading font-bold text-2xl">Mot de passe oublié</h2>
      <p>Si vous êtes encore connecté, ouvrez votre profil pour changer votre mot de passe. Sinon, contactez la personne qui administre votre plateforme. Cette installation ne propose pas de réinitialisation par e-mail.</p>
      <Link className="inline-flex items-center gap-2 text-sm font-bold text-primary" href="/login">Retour à la connexion <ArrowRight size={17}/></Link>
    </section>
    <section id="utilisation" className="glass-panel rounded-3xl p-6 space-y-4">
      <FileText aria-hidden="true" className="text-secondary"/>
      <h2 className="font-heading font-bold text-2xl">Conditions d’utilisation</h2>
      <p>Le catalogue est accessible sans compte. Pour postuler, utilisez votre espace étudiant et choisissez un CV. Les entreprises doivent faire valider leur compte avant de publier des offres.</p>
      <p>Utilisez des informations exactes et partagez uniquement les documents destinés au recrutement. Une candidature transmise reste associée à la version du CV envoyée.</p>
    </section>
    <section id="confidentialite" className="glass-panel rounded-3xl p-6 space-y-4">
      <Eye aria-hidden="true" className="text-secondary"/>
      <h2 className="font-heading font-bold text-2xl">Confidentialité</h2>
      <p>Les entreprises destinataires peuvent consulter les candidatures et les CV associés. Des membres connectés peuvent retrouver votre profil par recherche. Les administrateurs examinent les justificatifs des entreprises.</p>
      <p>Le navigateur conserve des cookies de session, vos préférences d’affichage et les offres que vous enregistrez sur cet appareil. Déconnectez-vous après utilisation sur un appareil partagé.</p>
      <p>Pour une question concernant vos données, adressez-vous à l’administrateur de votre installation.</p>
    </section>
    <Link href="/faq" className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-bold">Questions fréquentes <ArrowRight size={17}/></Link>
  </main>;
}
