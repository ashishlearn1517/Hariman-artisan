<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;

function spa(): Tests\TestCase
{
    return test()->withHeader('referer', 'http://localhost');
}

it('registers a user through the api', function () {
    $response = spa()->postJson('/api/auth/register', [
        'name' => 'ERP Admin',
        'email' => 'admin@hariman.test',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('user.email', 'admin@hariman.test');

    $this->assertAuthenticated();
});

it('authenticates a user through the api', function () {
    $user = User::factory()->create();

    $response = spa()->postJson('/api/auth/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response
        ->assertOk()
        ->assertJsonPath('user.id', $user->id);

    $this->assertAuthenticatedAs($user);
});

it('rejects invalid login credentials', function () {
    $user = User::factory()->create();

    spa()->postJson('/api/auth/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertUnprocessable();

    $this->assertGuest();
});

it('returns the current authenticated user', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->getJson('/api/auth/user')
        ->assertOk()
        ->assertJsonPath('user.email', $user->email);
});

it('logs out the current api session', function () {
    $user = User::factory()->create();

    spa()->postJson('/api/auth/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertOk();

    spa()->postJson('/api/auth/logout')
        ->assertOk()
        ->assertJsonPath('message', 'Signed out successfully.');
});

it('sends password reset links through the api', function () {
    Notification::fake();
    $user = User::factory()->create();

    $this->postJson('/api/auth/forgot-password', [
        'email' => $user->email,
    ])->assertOk();

    Notification::assertSentTo($user, ResetPassword::class);
});
