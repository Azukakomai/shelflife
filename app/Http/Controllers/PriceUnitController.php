<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdatePriceUnitRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;

class PriceUnitController extends Controller
{
    /**
     * Update the store-wide price unit ($ or IDR).
     */
    public function update(UpdatePriceUnitRequest $request): RedirectResponse
    {
        $priceUnit = Setting::setPriceUnit($request->validated('price_unit'));

        return back()->with('success', "Price unit updated to {$priceUnit}.");
    }
}
