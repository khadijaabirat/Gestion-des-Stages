import EntreprisesInfoContent from '@/components/entreprises-info/EntreprisesInfoContent';

export const metadata = {
  title: 'Recruter des stagiaires au Maroc | NexusIntern',
  description: 'Découvrez comment publier une offre de stage, suivre les candidatures et échanger avec les étudiants sur NexusIntern.',
};

export default function EntreprisesInfoPage() {
  return (
    <div className="pt-0 min-h-screen">
      <EntreprisesInfoContent />
    </div>
  );
}
