<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mapproval_shortage extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "process_approval":
                return self::process_approval($param);
            case "process_data":
                return self::process_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param){
        return "data tidak ada";
    }
    public static function process_approval($param){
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
        $query = collect($result);

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query = $query->filter(function ($item) use ($val) {
                    return isset($item->{$val['property']}) && $item->{$val['property']} == $val['value'];
                });
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $colname = ['SYSUPDATEDATE', 'SYSCREATEDATE'];

                if (in_array($val['property'], $colname)) {
                    $query = $query->filter(function ($item) use ($val) {
                        $formattedDate = date('Y-m-d H:i:s', strtotime($item->{$val['property']}));
                        return strpos($formattedDate, $val['value']) !== false;
                    });
                } else {
                    $query = $query->filter(function ($item) use ($val) {
                        return stripos($item->{$val['property']}, $val['value']) !== false;
                    });
                }
            }
        }

        $tempdb = clone $query;
        $count = $tempdb->count();

        if (array_key_exists('limit', $param)) {
            $query = $query->slice($param['start'], $param['limit']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query = $query->sortBy($val['property'], SORT_REGULAR, $val['direction'] === 'DESC');
            }
        } else {
            $query = $query->sortByDesc('SYSCREATEDATE');
        }

        $data = [
            'TotalRows' => $count,
            'Rows' => $query->values()
        ];

        if ($param['module'] == 'read_SHORTAGE') {
            return json_encode($data);
        } else {
            return json_encode($result);
        }
    }
    public static function process_data($param){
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

        // $mDokKurang = Mdok_kurang::view_pdf($vrequest);
        // return $mDokKurang;
    }

}
