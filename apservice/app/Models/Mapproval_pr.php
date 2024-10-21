<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mapproval_pr extends Model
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
    public static function read_data($param)
    {
        $query = DB::table('PAYMENT_REQUEST as A')
            ->select([
                'A.PRID',
                'A.PRNUMBER',
                'A.PRDEPTCODE',
                'A.PRDEPTNAME',
                'A.PRDATE',
                'A.PRSUPDUEDATE',
                'A.PRSUPCODE',
                'A.PRSUPNAME',
                'A.PRPOINVOICE',
                'A.PRPOINVOICE_DATE',
                'A.PRAMOUNT',
                'A.PRCURR',
                'A.PRREMARK',
                'A.PRSTATUS',
                'A.PRPOSTING_USER',
                'A.PRPOSTING_DATE',
                'A.PRCANCEL_USER',
                'A.PRCANCEL_DATE',
                'A.PRAPPROVAL1_USER',
                'A.PRAPPROVAL1_DATE',
                'A.PRAPPROVAL2_USER',
                'A.PRAPPROVAL2_DATE',
                'A.PRAPPROVAL3_USER',
                'A.PRAPPROVAL3_DATE',
                'A.PRAPPROVAL4_USER',
                'A.PRAPPROVAL4_DATE',
                'A.PRAPPROVAL5_USER',
                'A.PRAPPROVAL5_DATE',
                'A.PRAPPROVAL6_USER',
                'A.PRAPPROVAL6_DATE',
                'A.PRAPPROVAL7_USER',
                'A.PRAPPROVAL7_DATE',
                'A.PRAPPROVAL8_USER',
                'A.PRAPPROVAL8_DATE',
                'A.SYSCREATEUSER',
                DB::raw("FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE"),
                'A.SYSUPDATEUSER',
                DB::raw("FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE")
            ])
            ->leftJoin('CPUSER as B', function ($join) use ($param) {
                $join->on('A.PRDEPTCODE', '=', 'B.USERDEPT')
                    ->where('B.USERLOGIN', '=', $param['VUSERLOGIN']);
            })
            ->where([
                ['A.PRDEPTCODE', '=', DB::raw('B.USERDEPT')],
                ['A.PRSTATUS', '=', 'POSTING'],
                ['A.PRAPPROVAL1_USER', '=', null],
                ['A.PRAPPROVAL1_DATE', '=', null]
            ]);
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy($val["property"], $val['direction']);
            }
        }

        $tempdb = clone $query;
        $count = $tempdb->count();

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

        $mPettyCash = Mpettycash::view_pdf($vrequest);
        return $mPettyCash;
    }
}
//
