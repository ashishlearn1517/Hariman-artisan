<?php

use App\Models\CompanyProfile;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

it('creates the owner company profile', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $response = $this->actingAs($user)->postJson('/api/administration/company-profile', [
        'company_name' => 'Hariman Artisan',
        'company_code' => 'HA',
        'email' => 'info@hariman.com',
        'default_currency' => 'inr',
        'company_logo' => UploadedFile::fake()->image('logo.png'),
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('profile.company_name', 'Hariman Artisan')
        ->assertJsonPath('profile.default_currency', 'INR')
        ->assertJsonPath('profile.created_by', $user->id);

    Storage::disk('public')->assertExists($response->json('profile.company_logo'));
});

it('requires a company name', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson('/api/administration/company-profile', [
        'company_name' => '',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors('company_name');
});

it('allows only one company profile to be created initially', function () {
    $user = User::factory()->create();
    CompanyProfile::query()->create([
        'company_name' => 'Hariman Artisan',
        'created_by' => $user->id,
        'updated_by' => $user->id,
    ]);

    $this->actingAs($user)->postJson('/api/administration/company-profile', [
        'company_name' => 'Another Company',
    ])->assertUnprocessable();
});

it('updates the existing company profile', function () {
    $user = User::factory()->create();
    $profile = CompanyProfile::query()->create([
        'company_name' => 'Hariman Artisan',
        'created_by' => $user->id,
        'updated_by' => $user->id,
    ]);

    $this->actingAs($user)->postJson("/api/administration/company-profile/{$profile->id}", [
        '_method' => 'PUT',
        'company_name' => 'Hariman Artisan Private Limited',
        'is_active' => false,
    ])->assertOk()
        ->assertJsonPath('profile.company_name', 'Hariman Artisan Private Limited')
        ->assertJsonPath('profile.is_active', false);
});
