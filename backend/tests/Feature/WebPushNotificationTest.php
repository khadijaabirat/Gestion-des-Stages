<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\EntrepriseValidatedNotification;
use NotificationChannels\WebPush\WebPushChannel;
use Tests\TestCase;

class WebPushNotificationTest extends TestCase
{
    public function test_account_validation_supports_push_when_vapid_keys_are_configured(): void
    {
        $notification = new EntrepriseValidatedNotification();
        $user = new User();

        config([
            'webpush.vapid.public_key' => 'public-key',
            'webpush.vapid.private_key' => 'private-key',
        ]);

        $this->assertContains(WebPushChannel::class, $notification->via($user));

        $message = $notification->toWebPush($user, $notification)->toArray();
        $this->assertSame('Compte validé', $message['title']);
        $this->assertSame('/entreprise/dashboard', $message['data']['url']);
    }

    public function test_account_validation_keeps_database_notifications_when_push_is_not_configured(): void
    {
        $notification = new EntrepriseValidatedNotification();
        $user = new User();

        config([
            'webpush.vapid.public_key' => null,
            'webpush.vapid.private_key' => null,
        ]);

        $this->assertSame(['database'], $notification->via($user));
    }
}
