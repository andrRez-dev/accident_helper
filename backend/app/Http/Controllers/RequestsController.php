<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HelpRequest;
use App\Models\Incident;
use PHPUnit\TextUI\Help;

class RequestsController extends Controller
{
    public function getOwn(Request $req){
        $user = $req->user();

        $own_requests = HelpRequest::where('user_id', $user->id)->limit(20)->get();

        return response()->json([
            'message' => 'Successfull',
            'data' => [
                'own_requests' => $own_requests
                ]
        ], 200);
    }

    public function makeRequest(Request $req, string $incident_id){
        $user = $req->user();
        $req->merge(['incident_id' => $incident_id]);

        $req->validate([
            'incident_id' => 'required|exists:incidents,id'
        ]);

        $incident = Incident::where('id', $req['incident_id'])->first();
        if($user->id == $incident->user_id){
            return response()->json([
                'message' => 'Bad request'
            ], 400);
        }
        
        $own_requests = HelpRequest::where('user_id', $user->id)
            ->whereDate('created_at', '<=', now()->addDay())
            ->get();
        if($own_requests->count() > 5){
            return response()->json([
                'message' => 'Bad request. Wait for limit update'
            ], 400);
        }

        $request = HelpRequest::create([
            'user_id' => $user->id,
            'inc_id' => $req['incident_id'],
            'status' => 'pending'
        ]);

        return response()->json([
            'message' => 'Successfull',
            'data' =>  $request
        ], 200);
    }

    public function changeStatus(Request $req, string $request_id){
        $user = $req->user();

        $req->merge(['request_id' => $request_id]);
        $req->validate([
            'request_id' => 'required|exists:requests_to_help,id',
            'status' => 'required|in:accepted,rejected,completed'
        ]);

        $incident = Incident::query()
        ->with([
            'user:id,name,car_photo',
            'photo:id,path',
            'type:id,name',
            'help_request:id,inc_id,user_id,status'
        ])
        ->whereHas('help_request', function ($query) use ($req) {
            $query->where('id', $req['request_id']);
        })
        ->first();
        if($incident->user->id != $user->id){
            return response()->json([
                'message' => 'Bad request'
            ], 400);
        }

        $updatedRequest = HelpRequest::where('id', $req['request_id'])
            ->update([
                'status' => $req['status']
        ]);
        if($req['status'] == 'completed'){
            $incident->update([
                'is_active' => false
            ]);
        }

        if(!$updatedRequest){
            return response()->json([
                'message' => 'Internal error'
            ], 500);
        }

        return response()->json([
            'message' => 'Successfull', 
            'data' => [
                'request' => $updatedRequest
                ],
        ], 200);
    }
}
