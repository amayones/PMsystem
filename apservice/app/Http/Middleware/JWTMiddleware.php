<?php

namespace App\Http\Middleware;

use Closure;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Illuminate\Support\Facades\DB;


class JWTMiddleware
{
  public function handle($request, Closure $next)
  {
    // Cek apakah Authorization header ada
    if (!$request->header('Authorization')) {
      return response()->json([
        'success' => 'false',
        'message' => 'Authorization Token not found'
      ], 400);
    }

    try {
      // Ambil token dari header dan pastikan formatnya benar
      $token = $request->header('Authorization');
      if (strpos($token, 'Bearer ') === 0) {
        $token = str_replace('Bearer ', '', $token); // Hapus kata "Bearer " dari token
      } else {
        return response()->json([
          'success' => 'false',
          'message' => 'Authorization Token format is invalid'
        ], 400);
      }
      $token = str_replace('Bearer ', '', $token);
      // Ambil payload token
      $payload = JWTAuth::parseToken()->getPayload()->toArray();

      // Validasi klaim dalam payload (misalnya sub)
      if (!isset($payload['sub'])) {
        return response()->json([
          'success' => 'false',
          'message' => 'User not found in token'
        ], 404);
      }

      // Query langsung ke database menggunakan DB facade
      $user = DB::table('cpuser')
        ->where('useractive', 'YES')
        ->where('userlogin', $payload['sub'])
        ->first(); // Ambil satu hasil

      if (empty($user)) {
        return response()->json([
          'success' => 'false',
          'message' => 'User not found'
        ], 404);
      }
    } catch (TokenExpiredException $e) {
      return response()->json([
        'success' => 'false',
        'message' => 'Token has expired'
      ], 401);
    } catch (JWTException $e) {
      // Tangani error saat token tidak valid
      return response()->json([
        'success' => 'false',
        'message' => 'Token is invalid'
      ], 401);
    }

    return $next($request);
  }
}
