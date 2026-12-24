<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HelpRequest extends Model
{
    protected $table = 'requests_to_help';

    protected $fillable = [
        'user_id', 
        'inc_id', 
        'status'
    ];

    
}
