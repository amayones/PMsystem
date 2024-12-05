<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use DateTime;

class Mreject_settle extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::readData($param);
            case "process_data":
                return self::processData($param);
            default:
                return false;
        }
    }

    public static function readData($param)
    {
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
            ->leftJoin('RECEIPT_HEADER as C', 'A.PRNUMBER', '=', 'C.PRNUMBER')
            ->where([
                ['A.PRSTATUS', '=', 'POSTING'],
                ['A.SETLE_STATUS', '!=', 'SHORTAGE'],
                ['A.PRAPPROVAL4_USER', '!=', null],
                ['A.PRAPPROVAL4_DATE', '!=', null]
            ]);

        // Apply filters
        if (array_key_exists('keywhere', $param)) {
            $keyWhere = json_decode($param['keywhere'], true);
            foreach ($keyWhere as $key => $val) {
                $query->where('A.' . $val['property'], 'like', '%' . $val['value'] . '%');
            }
        }

        if (array_key_exists('filter', $param)) {
            $filter = json_decode($param['filter'], true);
            foreach ($filter as $key => $val) {
                $query->where('A.' . $val['property'], 'like', '%' . $val['value'] . '%');
            }
        }

        // Apply sorting
        if (array_key_exists('sort', $param)) {
            $sort = json_decode($param['sort'], true);
            foreach ($sort as $key => $val) {
                $query->orderBy($val["property"], $val['direction']);
            }
        } else {
            $query->orderBy("A.SYSCREATEDATE", "DESC");
        }


        // Get total count before applying limit
        $totalRows = $query->count();

        // Apply limit and offset
        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        $rows = $query->get()->toArray();

        // Response
        $data = [
            'TotalRows' => $totalRows,
            'Rows' => $rows
        ];

        return json_encode($data);
    }

    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_APPROVAL_FINANCE
        @VUSERLOGIN = ?, @VMODULE = ?, @VDATA = ?, @VITEM = ?";

        $result = DB::select($SQL_CALLSP, [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
            $param['vitem']
        ]);

        return json_encode($result);
    }

    public static function process_approval($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_APPROVAL
        @VUSERLOGIN = ?, @VMODULE = ?, @VDATA = ?, @VITEM = ?";

        $result = DB::select($SQL_CALLSP, [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
            $param['vitem']
        ]);

        return json_encode($result);
    }

    public static function view_pdf($param)
    {
        $vrequest = [
            'VUSERLOGIN' => $param['VUSERLOGIN'],
            'module' => 'show_data',
            'vdata' => $param['vdata'],
            'vitem' => '{}'
        ];

        $mpettycash = new Mpettycash();
        $result = $mpettycash->viewPdf($vrequest);

        return $result;
    }
}
