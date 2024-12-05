<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mapproval_st extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "process_approval":
                return self::process_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param){
        $query = DB::table('SETTLEMENT_HEADER as A')
        ->select([
            "A.PRID",
            "A.PRNUMBER",
            "A.PRDEPTCODE",
            "A.PRDEPTNAME",
            "A.PRDATE",
            "A.PRSUPDUEDATE",
            "A.PRSUPCODE",
            "A.PRSUPNAME",
            "A.PRPOINVOICE",
            "A.PRPOINVOICE_DATE",
            "A.AMOUNT_PR",
            "A.AMOUNT_SETLE",
            "A.AMOUNT_DIFF",
            "A.SETLE_STATUS",
            "A.SETLE_DATE",
            "A.SETLE_NUMBER",
            "A.TERBILANG",
            "C.TERBILANG as TERBILANG_DIF",
            "A.LAMPIRAN",
            "A.PRCURR",
            "A.PRREMARK",
            "A.PRSTATUS",
            "A.PRPOSTING_USER",
            "A.PRPOSTING_DATE",
            "A.PRCANCEL_USER",
            "A.PRCANCEL_DATE",
            "A.PRAPPROVAL1_USER",
            "A.PRAPPROVAL1_DATE",
            "A.PRAPPROVAL2_USER",
            "A.PRAPPROVAL2_DATE",
            "A.PRAPPROVAL3_USER",
            "A.PRAPPROVAL3_DATE",
            "A.PRAPPROVAL4_USER",
            "A.PRAPPROVAL4_DATE",
            "A.PRAPPROVAL5_USER",
            "A.PRAPPROVAL5_DATE",
            "A.SYSCREATEUSER",
            DB::raw("FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE"),
            "A.SYSUPDATEUSER",
            DB::raw("FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE")
        ])
        ->leftJoin('CPUSER as B', function($join) use ($param) {
            $join->on('A.PRDEPTCODE', '=', 'B.USERDEPT')
                 ->where('B.USERLOGIN', '=', $param['VUSERLOGIN']);
        })
        ->leftJoin('RECEIPT_HEADER as C', 'A.PRNUMBER', '=', 'C.PRNUMBER')
        ->where([
            ['A.PRDEPTCODE', '=', DB::raw('B.USERDEPT')],
            ['A.PRSTATUS', '=', 'POSTING'],
            ['A.SETLE_STATUS', '!=', 'SHORTAGE'],
            ['A.PRAPPROVAL1_USER', '=', null],
            ['A.PRAPPROVAL1_DATE', '=', null]
        ]);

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
        } else {
            $query->orderBy('SYSCREATEDATE', 'DESC');
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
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

        if ($param['module'] == 'read_ST') {
            return json_encode($data);
        } else {
            return json_encode($result);
        }
    }
    public static function view_pdf($param)
    {
        $vrequest = [
            'VUSERLOGIN' =>  $param['VUSERLOGIN'],
            'module' => 'show_data',
            'vdata' =>  $param['vdata'],
            'vitem' =>  '{}'
        ];

        $mPettyCash = Msettlement::view_pdf($vrequest);
        return $mPettyCash;
    }

}
//
