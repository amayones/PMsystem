<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Mby_email extends Model
{
    // If you want to use a specific table, uncomment the line below
    // protected $table = 'your_table_name';

    public static function approveData($param)
    {
        // Call the stored procedure and return results
        $result = DB::select("EXEC SP_PROCESS_APPROVAL_BYEMAIL @VDATA = ?", [$param]);

        return json_encode($result);
    }

    public static function reviseData($param)
    {
        // Call the stored procedure and return results
        $result = DB::select("EXEC SP_PROCESS_REVISE_BYEMAIL @VDATA = ?, @VREMARK = ?", [
            $param['param'] ?? null,
            $param['remark'] ?? null,
        ]);

        return json_encode($result);
    }
}
