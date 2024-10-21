<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mcron extends Model
{

    public static function check_email()
    {
        $SQL = DB::select("EXEC SP_SEND_EMAIL");
        return json_encode($SQL);
    }
}
