<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mpaid_shortage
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
        $query = DB::table('VW_SHORTAGE_PAYMENT AS A')
            ->leftJoin('VW_SETTLEMENT AS C', 'A.PRNUMBER', '=', 'C.PRNUMBER')
            ->selectRaw("
                A.PRID,
                A.PRNUMBER,
                A.PRDEPTCODE,
                A.PRDEPTNAME,
                A.PRDATE,
                A.PRSUPDUEDATE,
                A.PRSUPCODE,
                A.PRSUPNAME,
                A.PRPOINVOICE,
                A.PRPOINVOICE_DATE,
                A.AMOUNT_PR,
                A.AMOUNT_SETLE,
                A.AMOUNT_DIFF,
                A.SETLE_STATUS,
                A.SETLE_DATE,
                A.SETLE_NUMBER,
                A.SHORTAGE_NUMBER,
                A.TERBILANG AS TERBILANG_DIF,
                C.TERBILANG,
                A.LAMPIRAN,
                A.PRCURR,
                A.PRREMARK,
                A.PRSTATUS,
                A.PRPOSTING_USER,
                A.PRPOSTING_DATE,
                A.PRCANCEL_USER,
                A.PRCANCEL_DATE,
                A.PRAPPROVAL1_USER,
                A.PRAPPROVAL1_DATE,
                A.PRAPPROVAL2_USER,
                A.PRAPPROVAL2_DATE,
                A.PRAPPROVAL3_USER,
                A.PRAPPROVAL3_DATE,
                A.PRAPPROVAL4_USER,
                A.PRAPPROVAL4_DATE,
                A.PRAPPROVAL5_USER,
                A.PRAPPROVAL5_DATE,
                A.PAID_STATUS,
                A.PAID_DATE,
                A.SYSCREATEUSER,
                FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSCREATEDATE,
                A.SYSUPDATEUSER,
                FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSCREATEDATE
            ")
            ->where([
                ['A.PRSTATUS', '=', 'POSTING'],
                ['A.PRAPPROVAL5_USER', '!=', ' '],
                ['A.PAID_STATUS', '=', null]
            ]);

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

        $totalRows = $query->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy($val['property'], $val['direction']);
            }
        } else {
            $query->orderBy("A.SYSCREATEDATE", "DESC");
        }

        $rows = $query->get()->toArray();

        return json_encode([
            'TotalRows' => $totalRows,
            'Rows' => $rows
        ]);
    }

    public static function process_data($param)
    {
        $sql = "EXEC SP_PROCESS_APPROVAL_FINANCE @VUSERLOGIN = ?, @VMODULE = ?, @VDATA = ?, @VITEM = ?";
        $bindings = [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
            $param['vitem']
        ];

        $result = DB::select($sql, $bindings);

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

        $docModel = new Mdok_kurang();
        $result = $docModel->view_pdf($vrequest);

        return $result;
    }
}
