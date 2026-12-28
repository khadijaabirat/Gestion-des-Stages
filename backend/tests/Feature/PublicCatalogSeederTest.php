<?php

namespace Tests\Feature;

use App\Models\OffreStage;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PublicCatalogSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        if (DB::getDriverName() !== 'sqlite' || DB::getDatabaseName() !== ':memory:') {
            $this->markTestSkipped('Only run against the isolated SQLite test database.');
        }
    }

    public function test_it_adds_public_companies_and_offers_without_replacing_existing_users_and_is_repeatable(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'nom' => 'Existing admin']);

        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame('Existing admin', $admin->fresh()->nom);
        $this->assertSame(1, User::where('role', 'admin')->count());
        $this->assertSame(5, User::where('role', 'entreprise')->where('est_valide', true)->count());
        $this->assertSame(15, OffreStage::published()->count());

        $this->getJson('/api/home/data')->assertOk()
            ->assertJsonPath('stats.entreprises', 5)
            ->assertJsonPath('stats.offres', 15)
            ->assertJsonCount(5, 'partners')
            ->assertJsonCount(6, 'recent_offres');
    }
}
