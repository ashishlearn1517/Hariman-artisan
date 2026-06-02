<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'summary' => [
                ['label' => 'Raw Materials', 'value' => '1,284', 'change' => '+12.5%', 'tone' => 'blue'],
                ['label' => 'Open Purchase Orders', 'value' => '38', 'change' => '+4 this week', 'tone' => 'amber'],
                ['label' => 'Production Batches', 'value' => '16', 'change' => '7 active', 'tone' => 'emerald'],
                ['label' => 'Pending GRNs', 'value' => '9', 'change' => 'Needs review', 'tone' => 'rose'],
            ],
            'activity' => [
                'Purchase request HA-PR-1042 is awaiting approval.',
                'Warehouse A reported low stock for cane fiber.',
                'Batch PROD-2207 moved to finishing stage.',
            ],
        ]);
    }
}
