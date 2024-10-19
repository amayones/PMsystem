<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mapproval_receipt extends Model
{
    function read($param)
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
        $query = DB::table("RECEIPT_HEADER as A")
            ->select("A.*")
            ->leftJoin("CPUSER as B", "A.PRDEPTCODE = B.USERDEPT AND B.USERLOGIN='" . $param['VUSERLOGIN'] . "' ")
            ->where("
        A.PRSTATUS='POSTING' AND
        A.PRAPPROVAL1_USER IS NULL AND
        A.PRAPPROVAL1_DATE IS NULL
        ");

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->order_by($val["property"], $val['direction']);
            }
        }

        $tempdb = clone $query;
        $count = $tempdb->count_all_results();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_APPROVAL_SECTION
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?,
        @VITEM=?
        ";
        $data = [
            '@VUSERLOGIN' =>  $param['VUSERLOGIN'],
            '@VMODULE' =>  $param['module'],
            '@VDATA' =>  $param['vdata'],
            '@VITEM' =>  $param['vitem'],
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

        // $mDokLebih = Mdok_lebih::view_pdf($vrequest);
        // return $mDokLebih;
    }
}
//
