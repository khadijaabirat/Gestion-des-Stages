<?php

namespace Tests\Feature;

use App\Models\Candidature;
use App\Models\Cv;
use App\Models\OffreStage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PublicOffersTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        if (DB::getDriverName() !== 'sqlite' || DB::getDatabaseName() !== ':memory:') {
            $this->markTestSkipped('Only run against the isolated SQLite test database.');
        }
    }

    public function test_pagination_preserves_the_filtered_catalogue_and_its_order(): void
    {
        $company = User::factory()->entreprise()->create();
        $attributes = [
            'user_id' => $company->id,
            'titre' => 'Stage React',
            'localisation' => 'Rabat',
            'duree' => 3,
            'statut' => 'published',
            'created_at' => now(),
            'date_debut' => today()->addWeek(),
        ];
        $offers = OffreStage::factory()->count(3)->create($attributes);
        OffreStage::factory()->create(array_replace($attributes, ['localisation' => 'Tanger']));

        $filters = '?search=React&localisation=Rabat&duree=3&sort=date_debut';
        foreach (['/api/offres', '/api/offres-stage'] as $catalogue) {
            $first = $this->getJson($catalogue.$filters.'&per_page=2')->assertOk()
                ->assertJsonPath('meta.total', 3)
                ->assertJsonPath('data.0.id', $offers[2]->id)
                ->assertJsonPath('data.1.id', $offers[1]->id);
            $this->getJson($first->json('links.next'))->assertOk()
                ->assertJsonPath('meta.total', 3)
                ->assertJsonCount(1, 'data')
                ->assertJsonPath('data.0.id', $offers[0]->id);
            $this->getJson($catalogue.$filters.'&per_page=all')->assertOk()->assertJsonCount(3, 'data');
            $this->getJson($catalogue.'?per_page=0')->assertUnprocessable()->assertJsonValidationErrors('per_page');
        }
    }

    public function test_same_second_submissions_are_not_repeated_or_lost_between_pages(): void
    {
        $company = User::factory()->entreprise()->create();
        $student = User::factory()->etudiant()->create();
        $offers = OffreStage::factory()->count(12)->create([
            'user_id' => $company->id, 'statut' => 'published', 'created_at' => now(),
        ]);
        $applications = $offers->map(fn ($offer) => Candidature::create([
            'user_id' => $student->id, 'offre_stage_id' => $offer->id,
            'cv_file_snapshot' => 'test.pdf', 'statut' => 'en_attente',
        ]));

        foreach ([$student, $company] as $user) {
            $this->actingAs($user, 'sanctum');
            $first = $this->getJson('/api/candidatures')->assertOk()->json('data.data');
            $second = $this->getJson('/api/candidatures?page=2')->assertOk()->json('data.data');
            $this->assertSame($applications->pluck('id')->reverse()->values()->all(),
                array_column(array_merge($first, $second), 'id'));
        }
    }

    public function test_demo_home_links_match_public_results_and_seeding_can_be_retried(): void
    {
        Storage::fake('public');
        $this->seed();
        $this->seed();
        $home = $this->getJson('/api/home/data')->assertOk()
            ->assertJsonPath('stats.etudiants', 10)
            ->assertJsonPath('stats.entreprises', 5)
            ->assertJsonPath('stats.offres', 15)
            ->assertJsonCount(6, 'recent_offres')
            ->assertJsonCount(6, 'domains')
            ->assertJsonCount(4, 'cities')
            ->assertJsonCount(5, 'partners')
            ->assertJsonPath('partners.0.logo', null)
            ->json();

        foreach ($home['domains'] as $term => $total) {
            $this->assertGreaterThan(0, $total);
            $this->getJson('/api/offres?search='.rawurlencode($term))->assertOk()
                ->assertJsonPath('meta.total', $total);
        }
        foreach ($home['cities'] as $city) {
            $this->getJson('/api/offres?localisation='.rawurlencode($city['localisation']))->assertOk()
                ->assertJsonPath('meta.total', $city['total']);
        }

        $latest = $home['recent_offres'][0];
        $this->getJson('/api/offres')->assertOk()
            ->assertJsonPath('data.0.id', $latest['id'])
            ->assertJsonPath('data.0.entreprise.est_valide', true);
        $this->getJson('/api/offres/'.$latest['id'])->assertOk()
            ->assertJsonPath('data.entreprise.nom', $latest['entreprise']);

        $paths = Cv::pluck('file_path');
        $this->assertCount(10, $paths->unique());
        foreach ($paths as $path) {
            $this->assertStringStartsWith('%PDF-', Storage::disk('public')->get($path));
        }
    }

    public function test_home_only_counts_public_results_and_keeps_applications_private(): void
    {
        $company = User::factory()->entreprise()->create(['nom' => 'Design']);
        $blocked = User::factory()->entreprise()->create(['is_blocked' => true]);
        $student = User::factory()->etudiant()->create();
        $offer = OffreStage::factory()->create(['user_id' => $company->id, 'statut' => 'published']);
        OffreStage::factory()->create(['user_id' => $blocked->id, 'statut' => 'published']);
        OffreStage::factory()->create(['user_id' => $company->id, 'statut' => 'draft']);
        Candidature::create([
            'user_id' => $student->id,
            'offre_stage_id' => $offer->id,
            'cv_file_snapshot' => 'test.pdf',
            'statut' => 'accepte',
        ]);

        $this->getJson('/api/home/data')->assertOk()
            ->assertJsonPath('stats.offres', 1)
            ->assertJsonPath('stats.taux_reussite', 100)
            ->assertJsonPath('domains.Design', 1)
            ->assertJsonCount(1, 'partners')
            ->assertJsonCount(1, 'recent_offres')
            ->assertJsonPath('recent_activity', null)
            ->assertJsonMissingPath('recent_activity.etudiant_nom');
    }

    public function test_pending_applications_can_be_cancelled_and_final_decisions_are_protected(): void
    {
        Notification::fake();
        Storage::fake('public');
        $company = User::factory()->entreprise()->create(['telephone' => null]);
        $student = User::factory()->etudiant()->create(['telephone' => null]);
        $offers = OffreStage::factory()->count(2)->create(['user_id' => $company->id, 'statut' => 'published']);
        $applications = $offers->map(fn ($offer) => Candidature::create([
            'user_id' => $student->id,
            'offre_stage_id' => $offer->id,
            'cv_file_snapshot' => 'test.pdf',
            'statut' => 'en_attente',
        ]));

        $first = '/api/candidatures/'.$applications[0]->id;
        $second = '/api/candidatures/'.$applications[1]->id;
        $this->actingAs($student, 'sanctum')->putJson($first, ['statut' => 'annule'])->assertOk();
        $this->actingAs($company, 'sanctum')->putJson($first, ['statut' => 'accepte'])->assertStatus(400);
        $this->putJson($second, ['statut' => 'accepte'])->assertOk();
        $this->putJson($second, ['statut' => 'refuse'])->assertStatus(400);
        $this->actingAs($student, 'sanctum')->deleteJson($second)->assertStatus(400);
    }

    public function test_demo_dashboards_and_a_complete_application(): void
    {
        Storage::fake('public');
        Notification::fake();
        $this->seed();
        $offer = OffreStage::firstOrFail();
        $student = User::where('role', 'etudiant')->firstOrFail();
        $company = $offer->entreprise;
        $admin = User::where('role', 'admin')->firstOrFail();

        $this->actingAs($student, 'sanctum');
        foreach (['user', 'profil', 'cvs', 'notifications', 'conversations', 'candidatures'] as $path) {
            $this->getJson('/api/'.$path)->assertOk();
        }
        $this->postJson('/api/candidatures', [
            'offre_stage_id' => $offer->id,
            'cv_id' => Cv::where('user_id', $student->id)->firstOrFail()->id,
        ])->assertSuccessful();
        $application = Candidature::where('user_id', $student->id)->sole();
        Storage::disk('public')->assertExists($application->cv_file_snapshot);
        $this->actingAs($company, 'sanctum');
        foreach (['user', 'profil', 'notifications', 'conversations', 'entreprise/mes-offres',
            'entreprise/offres/'.$offer->id.'/candidatures', 'entreprise/stats', 'candidatures'] as $path) {
            $this->getJson('/api/'.$path)->assertOk();
        }
        $this->putJson('/api/candidatures/'.$application->id, ['statut' => 'accepte'])->assertOk();
        $this->assertDatabaseHas('candidatures', ['id' => $application->id, 'statut' => 'accepte']);
        $this->actingAs($admin, 'sanctum');
        foreach (['admin/offres', 'admin/users', 'admin/users/trashed',
            'admin/stats?period=7j', 'admin/stats?period=30j', 'admin/stats?period=12m'] as $path) {
            $this->getJson('/api/'.$path)->assertOk();
        }
    }
}
