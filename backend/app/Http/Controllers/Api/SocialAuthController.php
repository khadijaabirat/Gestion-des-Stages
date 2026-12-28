<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SocialAuthController extends Controller
{
    private $supportedProviders = ['google'];

    /**
     * Redirect the user to the Social authentication page.
     */
    public function redirectToProvider($provider)
    {
        if (!in_array($provider, $this->supportedProviders)) {
            return redirect(env('FRONTEND_URL', 'http://localhost:3001') . '/login?error=' . urlencode("Le fournisseur {$provider} n'est pas supporté."));
        }

        if (!config("services.{$provider}.client_id") || !config("services.{$provider}.client_secret")) {
            return redirect(env('FRONTEND_URL', 'http://localhost:3001').'/login?error=oauth_not_configured');
        }

        $driver = $provider === 'linkedin' ? 'linkedin-openid' : $provider;

        $socialite = Socialite::driver($driver)->stateless();
        
        if ($provider === 'linkedin') {
            $socialite->scopes(['openid', 'profile', 'email']);
        }

        return $socialite->redirect();
    }

    /**
     * Obtain the user information from the Provider.
     */
    public function handleProviderCallback(Request $request, $provider)
    {
        if (!in_array($provider, $this->supportedProviders)) {
            return redirect(env('FRONTEND_URL', 'http://localhost:3001') . '/login?error=' . urlencode("Le fournisseur {$provider} n'est pas supporté."));
        }

        $driver = $provider === 'linkedin' ? 'linkedin-openid' : $provider;

        try {
            $socialUser = Socialite::driver($driver)->stateless()->user();
            
            // Check if a user with this email already exists
            $user = User::where('email', $socialUser->getEmail())->first();

            if ($user?->is_blocked) {
                return redirect(env('FRONTEND_URL', 'http://localhost:3001').'/login?error=blocked');
            }
            if ($user) {
                // If user exists, update their auth_provider and provider_id
                $user->update([
                    'auth_provider' => $provider,
                    'provider_id' => $socialUser->getId(),
                    'provider_token' => $socialUser->token,
                ]);
                if (!$user->photo && $socialUser->getAvatar()) {
                    $user->update(['photo' => $socialUser->getAvatar()]);
                }
            } else {
                // If user doesn't exist, create a new one (as 'etudiant' by default)
                $user = User::create([
                    'nom' => $socialUser->getName() ?? 'Utilisateur',
                    'email' => $socialUser->getEmail(),
                    'password' => bcrypt(Str::random(24)), // Random password for SSO users
                    'role' => 'etudiant',
                    'photo' => $socialUser->getAvatar(),
                    'est_valide' => true,
                    'auth_provider' => $provider,
                    'provider_id' => $socialUser->getId(),
                    'provider_token' => $socialUser->token,
                ]);
            }

            // Log the user in (Sanctum SPA authentication)
            Auth::login($user);
            $request->session()->regenerate();
            
            return redirect(env('FRONTEND_URL', 'http://localhost:3001').'/'.$user->role.'/dashboard')
                ->cookie('userRole', $user->role, 120, '/', null, false, false)
                ->cookie('userName', $user->nom, 120, '/', null, false, false);

        } catch (\Throwable $e) {
            Log::error('Social authentication callback failed.', [
                'provider' => $provider,
                'exception' => $e,
            ]);

            return redirect(env('FRONTEND_URL', 'http://localhost:3001').'/login?error=oauth');
        }
    }
}
