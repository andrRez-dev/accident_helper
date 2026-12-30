<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Incident;
use App\Models\Photo;
use Illuminate\Support\Facades\Storage;
use App\Models\IncidentType;
use App\Models\HelpRequest;
use League\Uri\Builder;

class IncidentsController extends Controller
{
    /**
     * Get accidents
     */
    public function get(Request $request){
        $incidents = Incident::query()
        ->with([
            'user:id,name,email,phone',
            'type:id,name',
            'photo:id,path',
            'help_request:id,inc_id,user_id,status,created_at',
        ])
        ->latest('created_at')
        ->get();


        return response()->json([
            'status' => true,
            'message' => 'Successfull',
            'count' => $incidents->count(),
            'data' => $incidents->map(function ($incident) {
                return [
                    'id' => $incident->id,
                    'description' => $incident->description,
                    'long' => (float) $incident->long,
                    'lat' => (float) $incident->lat,
                    'is_active' => (boolean) $incident->is_active,
                    'created_at' => $incident->created_at,
                    'type_id' => $incident->type_id,
                    'type' => $incident->type->name,
                    'photo' => $incident->photo
                    ? (
                        parse_url($incident->photo->path, PHP_URL_SCHEME) !== null
                            ? $incident->photo->path
                            : Storage::disk('public')->url($incident->photo->path)
                    )
                    : null,

                    'author' => $incident->user ? [
                        'id' => $incident->user->id,
                        'name' => $incident->user->name,

                        'email' => $incident->help_request
                            ->contains('status', 'accepted')
                                ? $incident->user->email
                                : null,

                        'phone' => $incident->help_request
                            ->contains('status', 'accepted')
                                ? $incident->user->phone
                                : null,
                    ] : null,

                    'help_requests' => $incident->help_request->map(function ($request) {
                        return [
                            'id' => $request->id,
                            'user_id' => $request->user_id,
                            'user_name' => $request->user?->name,
                            'inc_id' => $request->inc_id,
                            'status' => $request->status,
                            'created_at' => $request->created_at,
                        ];
                    }),
                ];
            }),
        ]);
    }

    public function get_form_data(Request $req){
        $user = $req->user();

        $types = IncidentType::get();

        return response()->json([
            'status' => 'Successfull',
            'data' => $types->map(function ($request) {
                    return [
                        'id' => $request->id,
                        'name' => $request->name
                    ];
                })
        ]);
    }

    public function create(Request $req){
        $user = $req->user();

        $req->validate([
            'type_id' => "required|exists:types_of_incidents,id",
            'description' => "required|string|max:255",
            'long' => 'required|numeric|decimal:0,15|min:0|max:90',
            'lat' => 'required|numeric|decimal:0,15|min:0|max:90',
            'photo' => 'image'
        ]);

        $incident = Incident::create([
            'user_id' => $user->id,
            'type_id' => $req['type_id'],
            'description' => $req['description'],
            'long' => $req['long'],
            'lat' => $req['lat']
        ]);

        if($req->hasFile('photo') && $req->file('photo')->isValid()){
            $photoPath = $req->file('photo')->store("incidentsPhotos/{$incident->id}", 'public');
        
            $photo = Photo::create([
                'path' => $photoPath
            ]);

            $incident->update([
                'photo_id' => $photo->id
            ]);
        }

        return response()->json([
            'message' => 'Successfull',
            'data' => [
                'incident' => $incident
            ]
        ]);
    }

    public function edit(Request $req, string $incident_id){
        $user = $req->user();
        $req->merge(['incident_id' => $incident_id]);
        $req->validate([
            'incident_id' => 'required|exists:incidents,id',
            'type_id' => "required|exists:types_of_incidents,id",
            'description' => "required|string|max:255",
            'long' => 'required|numeric|decimal:0,15',
            'lat' => 'required|numeric|decimal:0,15',
            'photo' => 'image'
        ]);

        $incident = Incident::where('id', $req['incident_id'])->first();
        if(empty($incident) || $incident->user_id != $user->id){
            return response()->json([
                'message' => 'Bad request'
            ]);
        }
        
        $incident->update([
            'user_id' => $user->id,
            'type_id' => $req['type_id'],
            'description' => $req['description'],
            'long' => $req['long'],
            'lat' => $req['lat']
        ]);

        if($req->hasFile('photo') && $req->file('photo')->isValid()){
            Storage::disk('public')->delete($incident->photo->path);
            $photoPath = $req->file('photo')->store("incidentsPhotos/{$incident->id}", 'public');
            $photo = Photo::where('id', $incident->photo_id);
            $photo->update([
                'path' => $photoPath
            ]);
        }
        
        return response()->json([
            'message' => 'Successfull',
            'data' => [
                'incident' => $incident
            ]
        ]);
    }

    public function closeIncident(Request $req, string $incident_id){
        $user = $req->user();

        $req->merge(['incident_id' => $incident_id]);
        $req->validate([
            'incident_id' => 'required|exists:types_of_incidents,id'
        ]);

        $incident = Incident::where('id', $req['incident_id'])->first();

        if($incident->user->id != $user->id){
            return response()->json([
                'message' => 'Bad request'
            ], 400);
        }

        $incident->update([
            'is_active' => false
        ]);

        return response()->json([
            'message' => 'Successfull'
        ], 200);
    }
}
