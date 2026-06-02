<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Administration\CompanyProfileRequest;
use App\Models\CompanyProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class CompanyProfileController extends Controller
{
    private const FILE_FIELDS = [
        'company_logo',
        'report_logo',
        'watermark_logo',
        'company_stamp',
        'authorized_signature',
        'qr_code_image',
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'profile' => $this->serialize(CompanyProfile::query()->latest('id')->first()),
        ]);
    }

    public function store(CompanyProfileRequest $request): JsonResponse
    {
        if (CompanyProfile::query()->exists()) {
            return response()->json([
                'message' => 'A company profile already exists. Please edit the existing profile.',
            ], 422);
        }

        $profile = new CompanyProfile($this->validatedAttributes($request));
        $profile->created_by = $request->user()->id;
        $profile->updated_by = $request->user()->id;
        $this->storeUploads($request, $profile);
        $profile->save();

        return response()->json([
            'message' => 'Company profile created successfully.',
            'profile' => $this->serialize($profile->refresh()),
        ], 201);
    }

    public function show(CompanyProfile $companyProfile): JsonResponse
    {
        return response()->json([
            'profile' => $this->serialize($companyProfile),
        ]);
    }

    public function update(CompanyProfileRequest $request, CompanyProfile $companyProfile): JsonResponse
    {
        $companyProfile->fill($this->validatedAttributes($request));
        $companyProfile->updated_by = $request->user()->id;
        $this->storeUploads($request, $companyProfile);
        $companyProfile->save();

        return response()->json([
            'message' => 'Company profile updated successfully.',
            'profile' => $this->serialize($companyProfile->refresh()),
        ]);
    }

    private function validatedAttributes(CompanyProfileRequest $request): array
    {
        $data = $request->validated();

        foreach (self::FILE_FIELDS as $field) {
            unset($data[$field]);
        }

        $data['is_active'] = $request->boolean('is_active', true);
        $data['default_currency'] = isset($data['default_currency'])
            ? strtoupper($data['default_currency'])
            : null;

        return $data;
    }

    private function storeUploads(CompanyProfileRequest $request, CompanyProfile $profile): void
    {
        foreach (self::FILE_FIELDS as $field) {
            if (! $request->hasFile($field)) {
                continue;
            }

            if ($profile->{$field}) {
                Storage::disk('public')->delete($profile->{$field});
            }

            $profile->{$field} = $request->file($field)->store('company-profiles', 'public');
        }
    }

    private function serialize(?CompanyProfile $profile): ?array
    {
        if (! $profile) {
            return null;
        }

        $data = $profile->toArray();

        foreach (self::FILE_FIELDS as $field) {
            $data[$field.'_url'] = $profile->{$field}
                ? Storage::disk('public')->url($profile->{$field})
                : null;
        }

        return $data;
    }
}
