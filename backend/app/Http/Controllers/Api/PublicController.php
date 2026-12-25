<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Candidature;
use App\Models\User;
use App\Models\OffreStage;

class PublicController extends Controller
{
    private const DOMAINS = [
        'Informatique', 'Marketing', 'Design', 'Finance', 'Ressources humaines', 'Ingénierie',
    ];

    public function homeData()
    {
        $totalEtudiants = User::where('role', 'etudiant')->count();
        $totalEntreprises = User::where('role', 'entreprise')->where('est_valide', true)->count();
        $published = OffreStage::published()->activeEntreprise();

        // These are overlapping keyword searches, using the public index's three fields.
        // Aggregate them with the total in one pass, including when no offers match.
        $counts = (clone $published)
            ->join('users', 'users.id', '=', 'offre_stages.user_id')
            ->selectRaw('COUNT(*) AS total');
        foreach (self::DOMAINS as $index => $domain) {
            $counts->selectRaw(
                "COUNT(CASE WHEN offre_stages.titre LIKE ? OR offre_stages.description LIKE ? OR users.nom LIKE ? THEN 1 END) AS domain_$index",
                array_fill(0, 3, "%$domain%")
            );
        }
        $totals = $counts->toBase()->first();
        $domains = [];
        foreach (self::DOMAINS as $index => $domain) {
            $domains[$domain] = (int) $totals->{"domain_$index"};
        }

        $applications = Candidature::selectRaw(
            'COUNT(*) AS total, COUNT(CASE WHEN statut = ? THEN 1 END) AS accepted', ['accepte']
        )->toBase()->first();
        $tauxReussite = $applications->total > 0 ? round(100 * $applications->accepted / $applications->total) : 0;

        $stats = [
            'etudiants' => $totalEtudiants,
            'entreprises' => $totalEntreprises,
            'offres' => (int) $totals->total,
            'taux_reussite' => $tauxReussite,
            'taux_placement' => $tauxReussite
        ];

        $open = $published->where('date_expiration', '>=', today()->toDateString());
        $cities = (clone $open)
            ->selectRaw('localisation, COUNT(*) AS total')
            ->where('localisation', '<>', '')
            ->groupBy('localisation')
            ->orderByDesc('total')
            ->orderBy('localisation')
            ->limit(4)
            ->toBase()->get();

        $recentOffres = $open->with('entreprise:id,nom,photo')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->map(function ($offre) {
                $text = strtolower($offre->titre . ' ' . ($offre->description ?? ''));
                $tags = [];
                if (str_contains($text, 'react')) $tags[] = 'React';
                if (str_contains($text, 'laravel') || str_contains($text, 'php')) $tags[] = 'Laravel';
                if (preg_match('/\b(ia|ai|intelligence artificielle)\b/u', $text)) $tags[] = 'IA';
                if (preg_match('/\b(ui|ux|figma)\b/u', $text)) $tags[] = 'UI/UX';
                if (str_contains($text, 'python')) $tags[] = 'Python';
                if (str_contains($text, 'marketing')) $tags[] = 'Marketing';

                return [
                    'id' => $offre->id,
                    'titre' => $offre->titre,
                    'entreprise' => $offre->entreprise ? $offre->entreprise->nom : 'Entreprise Anonyme',
                    'logo' => $offre->entreprise ? $offre->entreprise->photo : null,
                    'localisation' => $offre->localisation,
                    'duree' => $offre->duree ?? 'Non spécifiée',
                    'tags' => array_slice($tags, 0, 3),
                    'created_at' => $offre->created_at
                ];
            });

        $partners = User::where('role', 'entreprise')
            ->where('est_valide', true)
            ->where('is_blocked', false)
            ->orderByRaw('photo IS NULL')
            ->orderBy('nom')
            ->orderBy('id')
            ->limit(10)
            ->get(['id', 'nom', 'photo'])
            ->map(function ($entreprise) {
                return [
                    'id' => $entreprise->id,
                    'nom' => $entreprise->nom,
                    'logo' => $entreprise->photo
                ];
            });

        return response()->json([
            'stats' => $stats,
            'cities' => $cities,
            'domains' => $domains,
            'recent_offres' => $recentOffres,
            'partners' => $partners,
            // Public data is aggregated. Application details stay behind authentication.
            'recent_activity' => null,
        ], 200);
    }
}
