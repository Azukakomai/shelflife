<?php

namespace App\Http\Requests;

use App\Models\Setting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePriceUnitRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('updatePriceUnit', Setting::class) ?? false;
    }

    /**
     * Normalize the input before validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->filled('price_unit')) {
            $normalized = trim((string) $this->input('price_unit'));

            if (mb_strtolower($normalized) === 'idr') {
                $normalized = Setting::PRICE_UNIT_IDR;
            }

            $this->merge(['price_unit' => $normalized]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'price_unit' => ['required', 'string', Rule::in(Setting::PRICE_UNITS)],
        ];
    }
}
