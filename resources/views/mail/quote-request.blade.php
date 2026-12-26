<x-mail::message>
# New quote request {{ $quote->reference }}

<x-mail::table>
| | |
|:--|:--|
| **Name** | {{ $quote->name }} |
| **Company** | {{ $quote->company ?: '—' }} |
| **Customer** | {{ Str::headline($quote->customer_type) }} |
| **Phone** | {{ $quote->phone }} |
| **Email** | {{ $quote->email }} |
| **Equipment** | {{ Str::headline($quote->equipment) }} |
| **Hire term** | {{ Str::headline($quote->duration) }} |
| **Start date** | {{ $quote->start_date?->toDateString() ?: '—' }} |
| **Emirate** | {{ Str::headline($quote->emirate) }} |
| **Site** | {{ $quote->site_location ?: '—' }} |
| **Load (t)** | {{ $quote->load_tonnes ?? '—' }} |
| **Operator** | {{ $quote->with_operator ? 'Yes' : 'No' }} |
| **Came from** | {{ $quote->source ?: '—' }} |
| **Language** | {{ $quote->locale === 'ar' ? 'Arabic' : 'English' }} |
</x-mail::table>

@if ($quote->message)
**Message**

{{ $quote->message }}
@endif

<x-mail::button :url="route('admin.quotes.show', $quote)">
Open in the admin
</x-mail::button>

Reply to this email to answer the customer.
</x-mail::message>
