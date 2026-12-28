<?php

namespace Database\Seeders;

use App\Models\OffreStage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PublicCatalogSeeder extends Seeder
{
    private const COMPANIES = [
        ['Atlas Digital', 'Casablanca'],
        ['Rif Industries', 'Tanger'],
        ['Marrakech Créative', 'Marrakech'],
        ['Souss Finance', 'Agadir'],
        ['Rabat Innovation', 'Rabat'],
    ];

    private const OFFERS = [
        ['Casablanca', 'Support informatique', 'Accompagnez les équipes sur les incidents réseau et documentez les solutions dans notre base de connaissances.'],
        ['Rabat', 'Marketing événementiel', 'Préparez les rencontres avec nos partenaires et coordonnez les inscriptions, les invitations et les retours des participants.'],
        ['Marrakech', 'Design graphique', 'Concevez des affiches et des supports numériques pour une série de rendez-vous culturels.'],
        ['Tanger', 'Finance et contrôle de gestion', 'Analysez les coûts de production et préparez les tableaux de suivi du budget mensuel.'],
        ['Agadir', 'Ingénierie des procédés', 'Étudiez les consommations d’eau et proposez des pistes de réduction avec les responsables de production.'],
        ['Casablanca', 'Ressources humaines et recrutement', 'Rédigez des annonces, organisez les entretiens et accompagnez les nouvelles recrues lors de leur intégration.'],
        ['Rabat', 'Développement mobile', 'Rejoignez le pôle informatique pour enrichir notre application mobile et tester son accessibilité sur Android et iOS.'],
        ['Tanger', 'Design industriel', 'Modélisez de nouvelles pièces et préparez des prototypes avec les équipes de fabrication.'],
        ['Marrakech', 'Analyse financière', 'Au sein du service finance, modélisez les recettes saisonnières et préparez les prévisions trimestrielles.'],
        ['Casablanca', 'Marketing de contenu', 'Déclinez notre ligne éditoriale en français et en arabe et analysez la portée de chaque publication.'],
        ['Rabat', 'Ingénierie des données', 'Automatisez les contrôles de qualité en Python et documentez les flux entre les bases de données et les outils de reporting.'],
        ['Marrakech', 'Assistant ressources humaines', 'Participez au recueil des besoins de formation et à la mise en place du calendrier des ateliers internes.'],
        ['Tanger', 'Finance et audit interne', 'Vérifiez les rapprochements de factures et participez aux missions d’audit avec le responsable financier.'],
        ['Casablanca', 'Product design · UI/UX', 'Observez les parcours sur notre application mobile, créez des prototypes Figma et organisez des tests avec les utilisateurs.'],
        ['Rabat', 'Développement web · React et Laravel', 'Intégrez notre équipe informatique pour développer un espace client, connecter les interfaces à une API REST et écrire les tests associés.'],
    ];

    public function run(): void
    {
$companies = collect(self::COMPANIES)->map(function (array $item, int $index) {
    [$name, $city] = $item;
                $email = sprintf('catalog-company-%02d@nexusintern.invalid', $index + 1);
            $company = User::withTrashed()->firstOrNew(['email' => $email]);

            if (!$company->exists) {
                $company->password = Hash::make(Str::random(64));
            } elseif ($company->trashed()) {
                $company->restore();
            }

            $company->fill([
                'nom' => $name,
                'role' => 'entreprise',
                'adresse' => $city,
                'est_valide' => true,
                'is_blocked' => false,
            ]);
            $company->save();

            return $company;
        });

        foreach (self::OFFERS as $index => [$city, $title, $description]) {
            $company = $companies[$index % $companies->count()];

            $offer = OffreStage::withTrashed()->firstOrNew([
                'user_id' => $company->id,
                'titre' => $title,
            ]);
            if ($offer->trashed()) {
                $offer->restore();
            }
            $offer->fill([
                'description' => $description,
                'localisation' => $city,
                'date_debut' => today()->addDays(7),
                'date_expiration' => today()->addDays(90),
                'duree' => 3,
                'statut' => 'published',
            ]);
            $offer->save();
        }
    }
}
