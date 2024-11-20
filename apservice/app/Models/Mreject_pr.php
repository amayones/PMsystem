<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use DateTime;

class Mreject_pr extends Model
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
        $query = DB::table(DB::raw(
            "(SELECT
            A.PRNUMBER,
            A.PRDEPTCODE,
            A.PRDEPTNAME,
            A.PRDATE,
            A.PRSUPDUEDATE,
            A.PRSUPCODE,
            A.PRSUPNAME,
            A.PRPOINVOICE,
            A.PRPOINVOICE_DATE,
            A.PRAMOUNT,
            A.PRCURR,
            A.PRREMARK,
            A.TERBILANG,
            A.LAMPIRAN,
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
            FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
            CASE
                WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND MODULNAME = 'PR'
                    AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND MODULNAME = 'PR'
                    AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND MODULNAME = 'PR'
                    AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND MODULNAME = 'PR'
                    AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND MODULNAME = 'PR'
                    AND APPROVAL1 = 'PR_APPROVAL5'
                ))
                ELSE 'Approved'
            END as STDOKUMEN
            FROM VW_PAYMENT_REQUEST as A
            LEFT JOIN VW_SETTLEMENT as B ON A.PRNUMBER = B.PRNUMBER
            WHERE B.PRNUMBER IS NULL
            AND A.PRSTATUS = 'POSTING'
            AND A.PRAPPROVAL5_USER != ''
            AND A.PAID_STATUS != 'paid'
            AND PAID_DATE IS NULL
            ) as temp_table"
        ))->select("*")->distinct();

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
