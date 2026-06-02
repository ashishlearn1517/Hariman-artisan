<?php

use App\Models\User;

it('protects the dashboard summary endpoint', function () {
    $this->getJson('/api/dashboard/summary')->assertUnauthorized();
});

it('returns dashboard summary data for authenticated users', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->getJson('/api/dashboard/summary')
        ->assertOk()
        ->assertJsonStructure([
            'summary' => [
                '*' => ['label', 'value', 'change', 'tone'],
            ],
            'activity',
        ]);
});
