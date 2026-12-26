<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Someone KLC rents cranes to.
 *
 * @property int $id
 * @property string $name
 * @property string|null $company
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $notes
 * @property bool $is_sample
 */
class Customer extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = ['name', 'company', 'phone', 'email', 'notes', 'is_sample'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['is_sample' => 'boolean'];
    }

    /**
     * @return HasMany<Rental, $this>
     */
    public function rentals(): HasMany
    {
        return $this->hasMany(Rental::class);
    }

    /** The company if there is one, and the person if not. */
    public function label(): string
    {
        return $this->company ?: $this->name;
    }

    /**
     * @param  Builder<Customer>  $query
     */
    public function scopeMatching(Builder $query, string $search): void
    {
        if ($search === '') {
            return;
        }

        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';

        $query->where(function (Builder $query) use ($like) {
            foreach (['name', 'company', 'phone', 'email'] as $column) {
                $query->orWhereRaw("customers.{$column} like ? escape '!'", [$like]);
            }
        });
    }
}
