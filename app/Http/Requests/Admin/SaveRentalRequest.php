<?php

namespace App\Http\Requests\Admin;

use App\Models\Rental;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveRentalRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'crane_id' => ['required', 'integer', Rule::exists('cranes', 'id')],
            'quote_request_id' => ['sometimes', 'nullable', 'integer', Rule::exists('quote_requests', 'id')],
            // Empty for a customer who is added along with the rental.
            'customer_id' => ['nullable', 'required_without:new_customer.name', 'integer', Rule::exists('customers', 'id')],
            'new_customer' => ['nullable', 'array'],
            'new_customer.name' => ['nullable', 'string', 'max:120'],
            'new_customer.company' => ['nullable', 'string', 'max:160'],
            'new_customer.phone' => ['nullable', 'string', 'max:40'],
            'rate' => ['required', 'numeric', 'min:1', 'max:99999999', 'decimal:0,2'],
            'period' => ['required', Rule::in(Rental::PERIODS)],
            'starts_on' => ['required', 'date_format:Y-m-d', 'after:2000-01-01', 'before:2100-01-01'],
            'due_on' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:starts_on', 'before:2100-01-01'],
            'returned_on' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:starts_on', 'before_or_equal:'.Rental::today()->toDateString()],
            'site' => ['nullable', 'string', 'max:160'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'crane_id.required' => 'Choose a machine.',
            'customer_id.required_without' => 'Choose a customer, or add a new one.',
            'rate.required' => 'Enter the price.',
            'due_on.after_or_equal' => 'This is before the machine goes out.',
            'returned_on.after_or_equal' => 'This is before the machine went out.',
            'returned_on.before_or_equal' => 'This day has not come yet. Use "Due back" for a planned return.',
        ];
    }

    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $rental = $this->route('rental');
            $wanted = new Rental($validator->safe()->only(['crane_id', 'starts_on', 'due_on', 'returned_on']));
            $clash = self::clash($wanted, $rental instanceof Rental ? $rental->id : null);

            if ($clash) {
                $validator->errors()->add('crane_id', self::explain($clash));
            }
        }];
    }

    /** Another rental that has the same crane on any of the same days. */
    public static function clash(Rental $wanted, ?int $except): ?Rental
    {
        $until = $wanted->takenUntil();

        return Rental::query()->with('customer')
            ->where('crane_id', $wanted->crane_id)
            ->when($except, fn ($query) => $query->whereKeyNot($except))
            ->orderBy('starts_on')
            ->get()
            ->first(function (Rental $other) use ($wanted, $until): bool {
                $otherUntil = $other->takenUntil();

                return ($until === null || $other->starts_on <= $until)
                    && ($otherUntil === null || $wanted->starts_on <= $otherUntil);
            });
    }

    public static function explain(Rental $clash): string
    {
        $day = fn (CarbonImmutable $date): string => $date->format('j M Y');
        $until = $clash->takenUntil();

        return "This machine is with {$clash->customer->label()} from {$day($clash->starts_on)}"
            .($until ? " to {$day($until)}." : ', with no return date.')
            .($clash->returned_on ? '' : ' Mark that rental as returned, or change its dates, first.');
    }
}
