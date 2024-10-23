<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Mmyprofile extends Model
{
    public static function change_password($param)
    {
        $vdata = json_decode($param['data'], true);

        $SQL_CALLSP = "EXEC SP_CHANGEPASSWORD
        @VUSERLOGIN=?,
        @VUSERPASSWORD=?,
        @VUSERPASSWORD_NEW=?
        ";
        $data = [
            $vdata['USERLOGIN'],
            $vdata['PASSWORD_LAMA'],
            $vdata["PASSWORD_BARU"]
        ];
        $result = DB::select($SQL_CALLSP, $data);
        return json_encode($result);
    }
}
