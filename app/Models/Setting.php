<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['key', 'value'])]
class Setting extends Model
{
    public const PRICE_UNIT_USD = '$';

    public const PRICE_UNIT_IDR = 'IDR';

    /**
     * Supported store-wide price units.
     *
     * @var array<int, string>
     */
    public const PRICE_UNITS = [
        self::PRICE_UNIT_USD,
        self::PRICE_UNIT_IDR,
    ];

    /**
     * The primary key associated with the table.
     */
    protected $primaryKey = 'key';

    /**
     * Indicates if the model's ID is auto-incrementing.
     */
    public $incrementing = false;

    /**
     * The data type of the primary key ID.
     */
    protected $keyType = 'string';

    /**
     * Get the configured store-wide price unit.
     */
    public static function priceUnit(): string
    {
        $value = static::query()
            ->where('key', 'price_unit')
            ->value('value');

        return in_array($value, self::PRICE_UNITS, true)
            ? $value
            : self::PRICE_UNIT_USD;
    }

    /**
     * Persist the store-wide price unit.
     */
    public static function setPriceUnit(string $priceUnit): string
    {
        static::query()->updateOrCreate(
            ['key' => 'price_unit'],
            ['value' => $priceUnit],
        );

        return $priceUnit;
    }
}
