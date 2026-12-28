<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\OffreStage;
use App\Models\Cv;
use App\Models\Experience;
use App\Models\Skill;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // This demo includes factory logins. Never mix them into an existing installation.
        if (User::withTrashed()->exists()) {
            $this->call(PublicCatalogSeeder::class);
            $this->command?->warn('Utilisateurs déjà présents; catalogue public de démonstration ajouté ou actualisé.');
            return;
        }

        DB::transaction(fn () => $this->seedDemo());
    }

    private function seedDemo(): void
    {
        $this->call([
            AdminSeeder::class,
            SkillsSeeder::class,
        ]);

        $entreprises = User::factory()->count(5)->entreprise()->create();

        // Keep three offers per company. Each home search and map link has a destination.
        $offres = [
            ['Casablanca', 'Support informatique', 'Accompagnez les équipes sur les incidents réseau et documentez les solutions dans notre base de connaissances.'],
            ['Rabat', 'Marketing événementiel', 'Préparez les rencontres avec nos partenaires et coordonnez les inscriptions, les invitations et les retours des participants.'],
            ['Marrakech', 'Design graphique', 'Concevez des affiches et des supports numériques pour une série de rendez-vous culturels.'],
            ['Tanger', 'Finance et contrôle de gestion', 'Analysez les coûts de production et préparez les tableaux de suivi du budget mensuel.'],
            ['Agadir', 'Ingénierie des procédés', 'Étudiez les consommations d’eau et proposez des pistes de réduction avec les responsables de production.'],
            ['Casablanca', 'Ressources humaines et recrutement', 'Rédigez des annonces, organisez les entretiens et accompagnez les nouvelles recrues lors de leur intégration.'],
            ['Rabat', 'Développement mobile', 'Rejoignez le pôle informatique pour enrichir notre application React Native et tester son accessibilité sur Android et iOS.'],
            ['Tanger', 'Design industriel', 'Modélisez de nouvelles pièces et préparez des prototypes avec les équipes de fabrication.'],
            ['Marrakech', 'Analyse financière', 'Au sein du service finance, modélisez les recettes saisonnières et préparez les prévisions trimestrielles.'],
            ['Casablanca', 'Marketing de contenu', 'Déclinez notre ligne éditoriale en français et en arabe et analysez la portée de chaque publication.'],
            ['Rabat', 'Ingénierie des données', 'Automatisez les contrôles de qualité en Python et documentez les flux entre les bases de données et les outils de reporting.'],
            ['Marrakech', 'Assistant ressources humaines', 'Participez au recueil des besoins de formation et à la mise en place du calendrier des ateliers internes.'],
            ['Tanger', 'Finance et audit interne', 'Vérifiez les rapprochements de factures et participez aux missions d’audit avec le responsable financier.'],
            ['Casablanca', 'Product design · UI/UX', 'Observez les parcours sur notre application mobile, créez des prototypes Figma et organisez des tests avec les utilisateurs.'],
            ['Rabat', 'Développement web · React et Laravel', 'Intégrez notre équipe informatique pour développer un espace client, connecter les interfaces à une API REST et écrire les tests associés.'],
        ];
        foreach ($offres as $index => [$localisation, $titre, $description]) {
            OffreStage::factory()->create([
                'user_id' => $entreprises[$index % $entreprises->count()]->id,
                'titre' => $titre,
                'description' => $description,
                'localisation' => $localisation,
                'statut' => 'published',
            ]);
        }

        $skills = Skill::all();

        User::factory()->count(10)->etudiant()->create()->each(function ($etudiant) use ($skills) {
            $competences = $skills->random(rand(3, 6));
            $etudiant->skills()->attach($competences->modelKeys());

            // Applying copies the selected public PDF into an application snapshot.
            $path = 'cvs/'.Str::uuid().'.pdf';
            $pdf = Pdf::loadView('pdf.cv-demo', compact('etudiant', 'competences'))->output();
            if (!Storage::disk('public')->put($path, $pdf)) {
                throw new RuntimeException('Impossible de créer le CV de démonstration.');
            }

            Cv::create([
                'user_id' => $etudiant->id,
                'title' => 'CV_' . $etudiant->nom,
                'file_path' => $path,
                'is_main' => true,
            ]);

            Experience::create([
                'user_id' => $etudiant->id,
                'titre' => 'Stage d\'observation',
                'entreprise' => 'Tech Company Maroc',
                'date_debut' => now()->subMonths(6),
                'date_fin' => now()->subMonths(4),
            ]);
        });
    }
}
