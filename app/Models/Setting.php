<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One value set from the admin. Read and write these through
 * App\Support\SiteSettings, which also encrypts the secret ones.
 *
 * @property string $key
 * @property string|null $value
 */
class Setting extends Model
{
    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public $incrementing = false;

    /**
     * @var list<string>
     */
    protected $fillable = ['key', 'value'];
}
