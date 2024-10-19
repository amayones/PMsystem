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
            default:
                return ['error' => 'Action not recognized'];
        }
    }

    // Fungsi login
    public static function login($params)
    {
        $SQL_CALLSP = "EXEC SP_USERLOGIN ?, ?";
        $data = [$params["username"], $params["password"]];
        $result = DB::select($SQL_CALLSP, $data);
        if ($result[0]->success === 'true') {
            $cpUserJWT = new userJWT($params["username"], $params["password"]);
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
}
