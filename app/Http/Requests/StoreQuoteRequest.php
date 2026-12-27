<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'customer_type' => ['required', Rule::in(['new', 'existing'])],
            'name' => ['required', 'string', 'max:120'],
            'company' => ['nullable', 'string', 'max:160'],
            'phone' => ['required', 'string', 'max:40', 'regex:/^[0-9+()\-\s]{6,40}$/'],
            'email' => ['required', 'email', 'max:190'],
            'equipment' => ['required', Rule::in([...config('klc.fleet'), 'not-sure'])],
            'more_equipment' => ['nullable', 'array', 'max:'.count(config('klc.fleet'))],
            'more_equipment.*' => ['distinct', 'different:equipment', Rule::in([...config('klc.fleet'), 'not-sure'])],
            'duration' => ['required', Rule::in(config('klc.durations'))],
            'start_date' => ['nullable', 'date', 'after_or_equal:today'],
            'emirate' => ['required', Rule::in(config('klc.emirates'))],
            'site_location' => ['nullable', 'string', 'max:190'],
            'load_tonnes' => ['nullable', 'numeric', 'min:0', 'max:5000'],
            'message' => ['nullable', 'string', 'max:3000'],
            'website' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => __('This field is required.'),
            'email' => __('Enter a valid email address.'),
            'more_equipment.*' => __('Choose one of the listed options.'),
            'in' => __('Choose one of the listed options.'),
            'date' => __('Enter a valid date.'),
            'after_or_equal' => __('The start date cannot be in the past.'),
            'numeric' => __('Enter a number.'),
            'min' => __('Enter a number.'),
            'max' => __('This value is too long or too large.'),
            'regex' => __('Enter a valid phone number.'),
        ];
    }
}
