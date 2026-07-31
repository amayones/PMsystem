<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use App\Custom\userJWT;
use Tymon\JWTAuth\Facades\JWTAuth;


class Mlogin extends Model
{

    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'login':
                return self::login($params);
            case 'reload':
                return self::reload($params);
            case 'refresh':
                return self::refresh_token($params);
            default:
                return ['error' => 'Action not recognized'];
        }
    }

    public static function cryptoJs_aes_decrypt($data, $key)
  {
    $data = base64_decode($data);
    if (substr($data, 0, 8) != "Salted__") {
      return false;
    }
    $salt = substr($data, 8, 8);
    $keyAndIV = self::aes_evpKDF($key, $salt);
    $decryptPassword = openssl_decrypt(
      substr($data, 16),
      "aes-256-cbc",
      $keyAndIV["key"],
      OPENSSL_RAW_DATA, // base64 was already decoded
      $keyAndIV["iv"]
    );
    return $decryptPassword;
  }

  public static function aes_evpKDF($password, $salt, $keySize = 8, $ivSize = 4, $iterations = 1, $hashAlgorithm = "md5")
  {
    $targetKeySize = $keySize + $ivSize;
    $derivedBytes = "";
    $numberOfDerivedWords = 0;
    $block = NULL;
    $hasher = hash_init($hashAlgorithm);
    while ($numberOfDerivedWords < $targetKeySize) {
      if ($block != NULL) {
        hash_update($hasher, $block);
      }
      hash_update($hasher, $password);
      hash_update($hasher, $salt);
      $block = hash_final($hasher, TRUE);
      $hasher = hash_init($hashAlgorithm);

      // Iterations
      for ($i = 1; $i < $iterations; $i++) {
        hash_update($hasher, $block);
        $block = hash_final($hasher, TRUE);
        $hasher = hash_init($hashAlgorithm);
      }

      $derivedBytes .= substr($block, 0, min(strlen($block), ($targetKeySize - $numberOfDerivedWords) * 4));

      $numberOfDerivedWords += strlen($block) / 4;
    }
    return array(
      "key" => substr($derivedBytes, 0, $keySize * 4),
      "iv" => substr($derivedBytes, $keySize * 4, $ivSize * 4)
    );
  }
    // Fungsi login
    public static function login($params)
    {
        $SQL_CALLSP = "EXEC SP_USERLOGIN ?, ?";
        

        $data = array(
            0 => self::cryptoJs_aes_decrypt($params["username"], "app-tdk-2024"),
            1 => self::cryptoJs_aes_decrypt($params["password"], "app-tdk-2024"),
          );


        $result = DB::select($SQL_CALLSP, $data);
        if ($result[0]->success === 'true') {
            $cpUserJWT = new userJWT($data[0], $data[1]);
            $token = JWTAuth::fromUser($cpUserJWT);
            $dtmenu = [
                'header' => $result[0]->dtmenu_header,
                'sub1' => $result[0]->dtmenu
            ];
            $hasil = array(
                'success' => 'true',
                'message' => 'Login Success..',
                'token' => $token,
                'dtmenu' => json_encode($dtmenu),
                'profile' => $result[0]->profile
            );
        } else {
            $hasil = array(
                'success' => 'false',
                'message' => 'User atau Password salah..'
            );
        }

        return json_encode($hasil);
    }

    public static function reload($params)
    {
        $SQL_CALLSP = "EXEC SP_USER_RELOAD ?";
        $data = [$params["username"]];
        $result = DB::select($SQL_CALLSP, $data);
        if ($result[0]->success === 'true') {
            $dtmenu = [
                'header' => $result[0]->dtmenu_header,
                'sub1' => $result[0]->dtmenu
            ];
            $hasil = array(
                'success' => 'true',
                'message' => 'Reload Success..',
                'dtmenu' =>  json_encode($dtmenu),
                'profile' => $result[0]->profile
            );
        } else {
            $hasil = array(
                'success' => 'false',
                'message' => 'User atau Password salah..'
            );
        }
        return json_encode($hasil);
    }

    public static function refresh_token($params)
    {
        try {
            $refreshToken = $params['refresh_token'] ?? '';
            
            if (empty($refreshToken)) {
                return json_encode([
                    'success' => 'false',
                    'message' => 'Refresh token is required'
                ]);
            }

            // Parse and validate the refresh token
            try {
                $payload = JWTAuth::setToken($refreshToken)->getPayload();
                $userLogin = $payload->get('sub');
            } catch (\Exception $e) {
                return json_encode([
                    'success' => 'false',
                    'message' => 'Invalid refresh token'
                ]);
            }

            // Get user data
            $SQL_CALLSP = "EXEC SP_USER_RELOAD ?";
            $data = [$userLogin];
            $result = DB::select($SQL_CALLSP, $data);
            
            if ($result[0]->success === 'true') {
                // Create new JWT token
                $cpUserJWT = new userJWT($userLogin, '');
                $newToken = JWTAuth::fromUser($cpUserJWT);
                
                $hasil = array(
                    'success' => 'true',
                    'message' => 'Token refreshed successfully',
                    'token' => $newToken,
                    'refresh_token' => $refreshToken // Keep same refresh token
                );
            } else {
                $hasil = array(
                    'success' => 'false',
                    'message' => 'User not found'
                );
            }
        } catch (\Exception $e) {
            $hasil = array(
                'success' => 'false',
                'message' => 'Error: ' . $e->getMessage()
            );
        }
        
        return json_encode($hasil);
    }
}
