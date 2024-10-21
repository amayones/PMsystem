<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException as ExceptionsJWTException;

class Mconfigkey extends Model
{
    public function getToken($profile)
    {
        $payload = [
            "iss" => "tdk",
            "aud" => "tdkapp",
            "iat" => time(),
            "nbf" => time(),
            'VUSERLOGIN' => $profile['USERLOGIN'],
            'VUSERNAME' => $profile['USERNAME'],
            'VUSERDEPT' => $profile['USERDEPT'],
            'VUSERPASS' => $profile['USERPASSWORD'],
            "exp" => time() + (60 * 60 * 3), // 60 seconds * 60 minutes = 3 hours
        ];

        // Use JWTAuth to encode the token
        try {
            $jwt = JWTAuth::claims($payload)->attempt($payload);
        } catch (ExceptionsJWTException $e) {
            // Handle token generation errors
            return response()->json(['success' => 'false', 'message' => 'Failed to create token: ' . $e->getMessage()]);
        }

        return $jwt;
    }

    public function checktoken()
    {
        $result = [];
        $authHeader = request()->header('Authorization');

        if (!$authHeader) {
            return response()->json(['success' => 'false', 'message' => 'Authorization header missing']);
        }

        $token = str_replace('Bearer ', '', $authHeader);

        try {
            // Decode the token using JWTAuth
            $decoded = JWTAuth::setToken($token)->check();
            $data = JWTAuth::setToken($token)->payload()->toArray(); // Get payload data

            if ($decoded) {
                $result = [
                    'success' => 'true',
                    'message' => 'Token Ok',
                    'data' => $data,
                ];
            } else {
                $result = [
                    'success' => 'false',
                    'message' => 'Silahkan Login kembali',
                ];
            }
        } catch (ExceptionsJWTException $e) {
            $result = [
                'success' => 'false',
                'message' => 'Akses ditolak token tidak valid: ' . $e->getMessage(),
            ];
        }

        return response()->json($result); // Return a JSON response
    }
}
