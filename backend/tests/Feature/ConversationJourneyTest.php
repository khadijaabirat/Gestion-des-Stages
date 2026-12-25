<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ConversationJourneyTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        if (DB::getDriverName() !== 'sqlite' || DB::getDatabaseName() !== ':memory:') {
            $this->markTestSkipped('Only run against the isolated SQLite test database.');
        }
    }

    public function test_opening_a_conversation_marks_its_messages_as_read(): void
    {
        $student = User::factory()->etudiant()->create();
        $company = User::factory()->entreprise()->create();
        Event::fake();
        Notification::fake();
        $this->actingAs($student, 'sanctum');
        $conversation = $this->postJson('/api/conversations', ['user_id' => $company->id])
            ->assertCreated()->json('data.id');
        $this->assertNotNull($conversation);
        $path = '/api/conversations/'.$conversation;
        $id = $this->postJson($path.'/messages', ['content' => 'Disponibilités de stage'])
            ->assertCreated()->json('data.id');
        $this->putJson('/api/messages/'.$id, ['content' => 'Disponibilités pour le stage'])
            ->assertOk();
        $this->actingAs($company, 'sanctum');
        $this->getJson('/api/conversations/unread-count')->assertOk()->assertJsonPath('unread_count', 1);
        $this->getJson($path)->assertOk();
        $this->getJson('/api/conversations/unread-count')->assertOk()->assertJsonPath('unread_count', 0);
        $this->assertDatabaseHas('messages', [
            'id' => $id, 'content' => 'Disponibilités pour le stage', 'is_read' => true,
        ]);
    }
}
