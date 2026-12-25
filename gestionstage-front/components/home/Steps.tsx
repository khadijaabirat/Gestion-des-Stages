import Link from 'next/link';
import { ArrowUpRight, FileText, MessagesSquare, Search, BadgeCheck, BriefcaseBusiness, Users } from 'lucide-react';

export function Steps({company=false}:{company?:boolean}) {
  const steps = company ? [
    [BadgeCheck,'Faites vérifier votre entreprise','Joignez un justificatif juridique lors de l’inscription. Un administrateur examinera votre demande.'],
    [BriefcaseBusiness,'Publiez votre offre','Précisez les missions, la ville et les dates du stage. Conservez un brouillon si besoin.'],
    [Users,'Rencontrez vos candidats','Consultez les CV, échangez par message et préparez la convention après acceptation.']
  ] as const : [
    [FileText,'Préparez votre profil','Renseignez votre parcours et vos compétences. Ajoutez un ou plusieurs CV.'],
    [Search,'Trouvez votre stage','Filtrez par ville et par durée, puis choisissez le CV à envoyer avec votre candidature.'],
    [MessagesSquare,'Suivez les réponses','Consultez vos candidatures et échangez avec les recruteurs depuis votre espace.']
  ] as const;
  return <section className="wrap shelf steps">
    <div className="shelf-title"><h2>{company?'Recruter sur NexusIntern':'Comment ça marche ?'}</h2>
      <Link href={company?'/register?type=entreprise':'/register'}>Créer mon compte <ArrowUpRight size={18}/></Link>
    </div>
    <ol className="listing-grid">{steps.map(([Icon,title,text], index)=>
      <li key={title}>
        <div className="milestone" aria-hidden="true">
          <Icon size={24} strokeWidth={1.8}/><span>0{index + 1}</span>
        </div>
        <h3>{title}</h3><p>{text}</p>
      </li>)}</ol>
  </section>;
}
