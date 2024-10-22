<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mmapp_shortage extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "process_data":
                return self::process_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        return "data tidak ada";
    }
    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_APPROVAL
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?,
        @VITEM=?
        ";
        $data = [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
            $param['vitem'],
        ];
        $result = DB::select($SQL_CALLSP, $data);
        return json_encode($result);
    }
    public static function view_pdf($param)
    {
        $vrequest = [
            'VUSERLOGIN' =>  $param['VUSERLOGIN'],
            'module' => 'show_data',
            'vdata' =>  $param['vdata'],
            'vitem' =>  '{}'
        ];

        $Mdok_kurang = new Mdok_kurang();
        $hasil = $Mdok_kurang->view_pdf($vrequest);
        return $hasil;
    }
}
//
