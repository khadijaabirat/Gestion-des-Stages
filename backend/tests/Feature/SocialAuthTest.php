<?php

namespace Tests\Feature;

use Tests\TestCase;

class SocialAuthTest extends TestCase
{
    public function test_google_redirect_reports_missing_oauth_credentials(): void
    {
        config([
            'services.google.client_id' => null,
            'services.google.client_secret' => null,
        ]);

        $this->get('/auth/google/redirect')
            ->assertRedirect('http://localhost:3001/login?error=oauth_not_configured');
    }
}
