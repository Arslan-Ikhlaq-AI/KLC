<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Database\Factories\QuoteRequestFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $reference
 * @property string $customer_type
 * @property string $name
 * @property string|null $company
 * @property string $phone
 * @property string $email
 * @property string $equipment
 * @property list<string>|null $more_equipment
 * @property string $duration
 * @property Carbon|null $start_date
 * @property string $emirate
 * @property string|null $site_location
 * @property float|null $load_tonnes
 * @property bool $with_operator
 * @property string|null $message
 * @property string $locale
 * @property string $status
 * @property string|null $notes
 * @property string|null $source
 * @property float|null $quoted_rate
 * @property string|null $quoted_period
 * @property Carbon|null $emailed_at
 * @property string|null $email_error
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class QuoteRequest extends Model
{
    /** @use HasFactory<QuoteRequestFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'reference',
        'customer_type',
        'name',
        'company',
        'phone',
        'email',
        'equipment',
        'more_equipment',
        'duration',
        'start_date',
        'emirate',
        'site_location',
        'load_tonnes',
        'with_operator',
        'message',
        'locale',
        'status',
        'notes',
        'source',
        'quoted_rate',
        'quoted_period',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'more_equipment' => 'array',
            'start_date' => 'date:Y-m-d',
            'load_tonnes' => 'float',
            'quoted_rate' => 'float',
            'with_operator' => 'boolean',
            'emailed_at' => 'datetime',
        ];
    }

    /**
     * Every machine asked for, in words: "Mobile Cranes, Forklifts".
     */
    public function machines(): string
    {
        return collect([$this->equipment, ...($this->more_equipment ?? [])])
            ->map(fn (string $slug) => Str::headline($slug))
            ->join(', ');
    }

    /**
     * What was rented out because of this request.
     *
     * @return HasMany<Rental, $this>
     */
    public function rentals(): HasMany
    {
        return $this->hasMany(Rental::class);
    }

    /**
     * Requests with these words in their reference or the customer's details.
     *
     * @param  Builder<QuoteRequest>  $query
     */
    public function scopeMatching(Builder $query, string $search): void
    {
        if ($search === '') {
            return;
        }

        // A % or _ in the words is a character to find, not a wildcard.
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';

        $query->where(function (Builder $query) use ($like) {
            foreach (['reference', 'name', 'company', 'phone', 'email', 'message'] as $column) {
                $query->orWhereRaw("quote_requests.{$column} like ? escape '!'", [$like]);
            }
        });
    }
}
