<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Msupplier extends Model
{
    public static function read($param){
        switch ($param["module"]) {
            case "read_data":
                return self::read_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param){
        $query = DB::table("MSUPPLIER")->select("*");

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->where($val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $colname = array('SYSUPDATEDATE', 'SYSCREATEDATE');
                if (in_array($val['property'], $colname)) {
                    $query->like("TO_CHAR(" . $val['property'] . ", 'YYYY-MM-DD HH24:MI:SS')", $val['value']);
                } else {
                    $query->like("UPPER(" . $val['property'] . ")", strtoupper($val['value']), 'both');
                }
            }
        }

        $tempdb = clone $query;
        $count = $tempdb->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy($val['property'], $val['direction']);
            }
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    public static function read_datapusat($param){
        $query = DB::table("MWAREHOUSE")
        ->select("
            WHID,
            WHCODE,
            WHNAME,
            WHTYPE,
            WHPROVINSI,
            WHKABUPATEN,
            WHKECAMATAN,
            WHKELURAHAN,
            WHKODEPOS,
            WHALAMAT,
            FORMAT(WHJOINDATE,'yyyy-MM-dd') as WHJOINDATE,
            WHSTATUS,
            WHPHONE1,
            WHPHONE2,
            SYSCREATEUSER,SYSCREATEDATE,SYSUPDATEUSER,SYSUPDATEDATE

            ")->where(
                "
                MWAREHOUSE.WHTYPE='PUSAT'
                "
            );


        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->where($val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $colname = array('SYSUPDATEDATE', 'SYSCREATEDATE');
                if (in_array($val['property'], $colname)) {
                    $query->like("TO_CHAR(" . $val['property'] . ", 'YYYY-MM-DD HH24:MI:SS')", $val['value']);
                } else {
                    $query->like("UPPER(" . $val['property'] . ")", strtoupper($val['value']), 'both');
                }
            }
        }



        $tempdb = clone $query;
        $count = $tempdb->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->order_by($val['property'], $val['direction']);
            }
        }

        $rows = $query->get();
        $data =[
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    public static function proses_save($param){
        $SQL_CALLSP = "EXEC SP_WAREHOUSE
        @VUSERDEPT=?,
        @VUSERNAME=?,
        @VMODULE=?,
        @VDATA=?
        ";
        $data = [
            $param['VUSERDEPT'],
            $param['VUSERNAME'],
            $param['module'],
            isset($param['vdata']) ? $param['vdata'] : '',
        ];
        $result = DB::select($SQL_CALLSP, $data);
        //$vdtpis = json_decode($row['vjson_datapis']);

        return json_encode($result);
    }
}
