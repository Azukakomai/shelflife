<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePriceUnitRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class PriceUnitController extends Controller
{
    /**
     * Update the store-wide price unit ($ or IDR).
     */
    public function update(UpdatePriceUnitRequest $request): RedirectResponse
    {
        Gate::authorize('updatePriceUnit', Setting::class);

        $priceUnit = Setting::setPriceUnit($request->validated('price_unit'));

        return back()->with('success', "Price unit updated to {$priceUnit}.");
    }
}
