<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One page opened by a visitor who allowed statistics cookies.
 *
 * @property int $id
 * @property string $visitor
 * @property string $day
 * @property string $path
 * @property string $locale
 * @property string|null $referrer
 * @property string $device
 */
class PageView extends Model
{
    public const UPDATED_AT = null;

    /**
     * @var list<string>
     */
    protected $fillable = ['visitor', 'day', 'path', 'locale', 'referrer', 'device', 'created_at'];
}
