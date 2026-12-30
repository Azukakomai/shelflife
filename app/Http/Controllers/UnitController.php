<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUnitRequest;
use App\Http\Requests\UpdateUnitRequest;
use App\Models\Product;
use App\Models\Unit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class UnitController extends Controller
{
    /**
     * Store a newly created unit.
     */
    public function store(StoreUnitRequest $request): RedirectResponse
    {
        $unit = Unit::create($request->validated());

        return back()->with('success', "Unit \"{$unit->name}\" created.");
    }

    /**
     * Update the specified unit and sync any products using the old unit name.
     */
    public function update(UpdateUnitRequest $request, Unit $unit): RedirectResponse
    {
        $newName = $request->validated('name');
        $previousName = $unit->name;

        DB::transaction(function () use ($unit, $previousName, $newName): void {
            $unit->update(['name' => $newName]);

            if ($previousName !== $newName) {
                Product::query()
                    ->where('unit', $previousName)
                    ->update(['unit' => $newName]);
            }
        });

        return back()->with('success', "Unit \"{$unit->name}\" updated.");
    }

    /**
     * Delete a unit that is not currently used by any product.
     */
    public function destroy(Unit $unit): RedirectResponse
    {
        Gate::authorize('delete', $unit);

        if ($unit->products()->exists()) {
            return back()->with('error', "\"{$unit->name}\" is used by products and cannot be deleted.");
        }

        $name = $unit->name;
        $unit->delete();

        return back()->with('success', "Unit \"{$name}\" deleted.");
    }
}
