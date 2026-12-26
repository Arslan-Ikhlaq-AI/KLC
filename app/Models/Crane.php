<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A crane that KLC rents out.
 *
 * @property int $id
 * @property string $name
 * @property string|null $number
 * @property int|null $tonnes
 * @property float|null $daily_rate
 * @property float|null $weekly_rate
 * @property float|null $monthly_rate
 * @property string $condition
 * @property string|null $notes
 * @property bool $is_sample
 */
class Crane extends Model
{
    /** Ready to go out, being repaired, or no longer KLC's. */
    public const CONDITIONS = ['ready', 'workshop', 'sold'];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name', 'number', 'tonnes', 'daily_rate', 'weekly_rate', 'monthly_rate', 'condition', 'notes', 'is_sample',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tonnes' => 'integer',
            'daily_rate' => 'float',
            'weekly_rate' => 'float',
            'monthly_rate' => 'float',
            'is_sample' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Rental, $this>
     */
    public function rentals(): HasMany
    {
        return $this->hasMany(Rental::class);
    }
}
