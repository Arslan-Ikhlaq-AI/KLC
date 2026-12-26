<?php

use App\Http\Controllers\Admin\ContactController;
use App\Http\Controllers\Admin\CookieController;
use App\Http\Controllers\Admin\CraneController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EmailController;
use App\Http\Controllers\Admin\PostController as AdminPostController;
use App\Http\Controllers\Admin\QuoteController;
use App\Http\Controllers\Admin\RentalController;
use App\Http\Controllers\Admin\VisitorController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\QuoteRequestController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\VisitController;
use App\Http\Middleware\SetLocale;
use App\Support\DemoData;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
| Public site. English lives at the root, Arabic under /ar.
| English route names are unprefixed (home, fleet.index, ...),
| Arabic ones are prefixed with "ar." (ar.home, ar.fleet.index, ...).
*/
foreach (['en' => '', 'ar' => 'ar'] as $locale => $prefix) {
    Route::middleware(SetLocale::class.':'.$locale)
        ->prefix($prefix)
        ->name($prefix === '' ? '' : $prefix.'.')
        ->group(function () {
            Route::get('/', [SiteController::class, 'home'])->name('home');
            Route::get('fleet', [SiteController::class, 'fleet'])->name('fleet.index');
            Route::get('fleet/{category}', [SiteController::class, 'fleetShow'])
                ->whereIn('category', config('klc.fleet'))
                ->name('fleet.show');
            Route::get('leasing', [SiteController::class, 'leasing'])->name('leasing');
            Route::get('portfolio', [SiteController::class, 'portfolio'])->name('portfolio');
            Route::get('contact', [SiteController::class, 'contact'])->name('contact');
            Route::get('blog', [PostController::class, 'index'])->name('blog.index');
            Route::get('blog/{slug}', [PostController::class, 'show'])
                ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')
                ->name('blog.show');
            Route::get('cookies', [SiteController::class, 'cookies'])->name('cookies');
            Route::get('quote', [SiteController::class, 'quote'])->name('quote.create');
            Route::post('quote', [QuoteRequestController::class, 'store'])
                ->middleware('throttle:6,1')
                ->name('quote.store');
        });
}

Route::post('visits', VisitController::class)->middleware('throttle:60,1')->name('visits.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
});

/*
| The admin. Only accounts that pass the "manage-site" gate get in.
*/
Route::redirect('admin', '/dashboard');

Route::middleware(['auth', 'verified', 'can:manage-site'])
    ->prefix('dashboard')
    ->name('admin.')
    ->group(function () {
        Route::get('quotes', [QuoteController::class, 'index'])->name('quotes.index');
        Route::get('quotes/export', [QuoteController::class, 'export'])->name('quotes.export');
        Route::get('quotes/{quote}', [QuoteController::class, 'show'])->name('quotes.show');
        Route::patch('quotes/{quote}', [QuoteController::class, 'update'])->name('quotes.update');
        Route::delete('quotes/{quote}', [QuoteController::class, 'destroy'])->name('quotes.destroy');
        Route::post('quotes/{quote}/email', [QuoteController::class, 'email'])
            ->middleware('throttle:10,1')
            ->name('quotes.email');

        Route::get('contacts', [ContactController::class, 'index'])->name('contacts.index');
        Route::get('contacts/export', [ContactController::class, 'export'])->name('contacts.export');

        Route::get('monthly-totals', [RentalController::class, 'report'])->name('rentals.report');
        Route::get('monthly-totals/export', [RentalController::class, 'export'])->name('rentals.export');
        Route::patch('rentals/{rental}/return', [RentalController::class, 'giveBack'])->name('rentals.return');
        Route::resource('rentals', RentalController::class)->except('show');
        Route::resource('cranes', CraneController::class)->except('show');
        Route::post('quotes/{quote}/customer', [CustomerController::class, 'fromQuote'])->name('customers.from-quote');
        Route::resource('customers', CustomerController::class)->except('show');

        Route::post('posts/preview', [AdminPostController::class, 'preview'])->name('posts.preview');
        Route::post('posts/pictures', [AdminPostController::class, 'picture'])->name('posts.pictures');
        Route::post('posts/{post}/duplicate', [AdminPostController::class, 'duplicate'])->name('posts.duplicate');
        Route::resource('posts', AdminPostController::class)->except('show');

        Route::get('visitors', VisitorController::class)->name('visitors');
        Route::delete('samples', function () {
            DemoData::clear();
            Inertia::flash('toast', ['type' => 'success', 'message' => 'Sample data removed.']);

            return back();
        })->name('samples.destroy');

        Route::get('email', [EmailController::class, 'edit'])->name('email.edit');
        Route::put('email', [EmailController::class, 'update'])->name('email.update');
        Route::post('email/test', [EmailController::class, 'test'])
            ->middleware('throttle:6,1')
            ->name('email.test');

        Route::get('cookies', [CookieController::class, 'edit'])->name('cookies.edit');
        Route::put('cookies', [CookieController::class, 'update'])->name('cookies.update');
    });

require __DIR__.'/settings.php';
