<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Photo;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;


class UsersController extends Controller
{
    /**
     * User registration
     */
    public function register(Request $req){
        $req->validate([
            'username' => 'required|string|min:2|max:28|regex:/^[\p{L}\s\-\'\.]+$/u',
            'email' => 'required|email',
            'password' => 'required|alpha_dash:ascii|min:6|max:255'
        ]);

        if(User::where('email', $req['email'])->doesntExist()){
            $user = User::create([
                'name' => $req['username'],
                'email' => $req['email'],
                'password' => Hash::make($req['password'])
            ]);

            $token = $user->createToken('user-access-token', ['*'], now()->plus(weeks: 1))->plainTextToken;

            return response()->json([
                'status' => 'Registered',
                'token' => $token,
                'user_info' => $user
            ], 200);
        }
        else{
            return response()->json([
                'message' => 'You already have an account'
            ], 400);
        }
    }
    /**
     * User login
     */

    public function login(Request $req){
        $req->validate([
            'email' => 'required|email',
            'password' => 'required|alpha_dash:ascii|min:6|max:255'
        ]);

        $user = User::where('email', $req['email'])->first();
        if(empty($user) || !Hash::check($req['password'], $user->password)){
            return response()->json([
                'Wrong email or password'
            ], 400);
        }
        $user->tokens()->delete();
        
        $token = $user->createToken('user-access-token', ['*'], now()->plus(weeks: 1))->plainTextToken;

        return response()->json([
            'status' => 'Successfull',
            'token' => $token,
            'user_info' => $user
        ], 200);
    }
    /**
     * Set car photo
     */

    public function setCarPhoto(Request $req){
        $user = $req->user();
        $req->validate([
            'carPhoto' => 'required|image|max:5120'
        ]);

        $existedInDb = User::where('id', $user->id)->first();
        if(empty($existedInDb)){
            return response()->json([
                'message' => 'Bad request'
            ], 400);
        }
        if($existedInDb->carPhoto != null){
            Storage::delete($existedInDb->carPhoto);
        }
        $photoPath = $req->file('carPhoto')->store("carPhotos/{$user->id}", 'public');

        $existedInDb->update(['carPhoto' => $photoPath]);

        return response()->json([
            'message' => 'Car photo updated'
        ], 200);
    }

    public function log_out(Request $req){
        $user = $req->user();

        $user->tokens()->delete();

        return response()->json([
            'message' => 'Successfull'
        ], 200);    
    }
}
