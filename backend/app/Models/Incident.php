<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Incident extends Model
{
    protected $fillable = [
        'user_id',
        'type_id',
        'photo_id',
        'description',
        'long',
        'lat',
        'is_active',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function photo(): BelongsTo
    {
        return $this->belongsTo(Photo::class);
    }

    public function type(): BelongsTo
    {
        return $this->belongsTo(IncidentType::class, 'type_id');
    }

    public function help_request(): HasMany
    {
        return $this->hasMany(HelpRequest::class, 'inc_id');
    }
}
