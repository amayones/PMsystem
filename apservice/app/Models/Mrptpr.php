<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use Box\Spout\Writer\Common\Creator\WriterEntityFactory;
use Box\Spout\Common\Entity\Style\StyleBuilder;

class Mrptpr extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_history":
                return self::read_history($param);
            case "process_data":
                return self::process_data($param);
            case "download_file":
                return self::download_file($param);
            case "download_file_detail":
                return self::download_file_detail($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table(DB::raw(
            "(SELECT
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
                A.PRAMOUNT,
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
                A.SYSCREATEUSER,
                FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSCREATEDATE,
                A.SYSUPDATEUSER,
                FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSUPDATEDATE,
                CASE
                    WHEN A.PRSTATUS = 'OPEN' THEN '-'
                    WHEN A.PRSTATUS = 'REVISE' THEN '-'
                    WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL1'
                    ))
                    WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL2'
                    ))
                    WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL3'
                    ))
                    WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL4'
                    ))
                    WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL5'
                    ))
                    ELSE 'Approved'
                END AS STDOKUMEN
            FROM VW_PAYMENT_REQUEST AS A
            LEFT JOIN CPUSER_DEPARTMENT AS B ON A.PRDEPTCODE = B.USERDEPT
            AND B.USERLOGIN = '" . $param['VUSERLOGIN'] . "'
            WHERE A.PRSTATUS != 'OPEN'
            AND A.PRSTATUS != 'CLOSE'
            AND A.PRDEPTCODE = B.USERDEPT) AS temp_table"
        ))
            ->select('*')
            ->distinct();

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                if ($val['property'] == 'STDOKUMEN') {
                    $query->whereRaw("UPPER(STDOKUMEN) LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
                } else {
                    $query->whereRaw("UPPER({$val['property']}) LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
                }
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy($val["property"], $val['direction']);
            }
        } else {
            $query->orderBy("SYSCREATEDATE", "desc");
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
    public static function read_history($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $query = DB::table('PAYMENT_REQUEST_LOG AS A')
            ->select([
                'A.PRID',
                'A.PRNUMBER',
                'A.REMARK',
                'A.CATEGORY',
                'A.SYSCREATEUSER',
                'A.SYSCREATEDATE'
            ])
            ->where('A.PRNUMBER', '=', $vdata['PRNUMBER']);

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
    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_PAYMENTREQUEST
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

    public static function download_file($param)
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
                A.SYSCREATEUSER,
                FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSCREATEDATE,
                A.SYSUPDATEUSER,
                FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSUPDATEDATE,
                CASE
                    WHEN A.PRSTATUS = 'OPEN' THEN '-'
                    WHEN A.PRSTATUS = 'REVISE' THEN '-'
                    WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL1'
                    ))
                    WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL2'
                    ))
                    WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL3'
                    ))
                    WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL4'
                    ))
                    WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME
                        FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND VW_APPROVAL.MODULNAME = 'PR'
                        AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL5'
                    ))
                    ELSE 'Approved'
                END AS STDOKUMEN
            FROM VW_PAYMENT_REQUEST AS A
            LEFT JOIN CPUSER_DEPARTMENT AS B ON A.PRDEPTCODE = B.USERDEPT
            AND B.USERLOGIN = '" . $param['VUSERLOGIN'] . "'
            WHERE A.PRSTATUS != 'OPEN'
            AND A.PRSTATUS != 'CLOSE'
            AND A.PRDEPTCODE = B.USERDEPT) AS temp_table"
        ))
        ->select('*')
        ->distinct();

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                if ($val['property'] == 'STDOKUMEN') {
                    $query->whereRaw("UPPER(STDOKUMEN) LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
                } else {
                    $query->whereRaw("UPPER({$val['property']}) LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
                }
            }
        }

        $dateTime = new \DateTime();
        $vfilename = 'download_report_pr_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
        $directoryPath = base_path('z_download');

        if (!is_dir($directoryPath)) {
            mkdir($directoryPath, 0775, true);
        }

        $filepath = $directoryPath . '/' . $vfilename;

        $rows = $query->get()->toArray();
        if (!$rows) {
            $hasil = [
                'success' => "false",
                'message' => 'Data to download empty',
            ];

            return json_encode($hasil);
        }

        $writer = WriterEntityFactory::createXLSXWriter();
        $writer->openToFile($filepath);

        $header = array_keys((array)$rows[0] ?? []);
        $headerRow = WriterEntityFactory::createRowFromArray($header);
        $writer->addRow($headerRow);

        foreach ($rows as $row) {
            $dataRow = WriterEntityFactory::createRowFromArray((array)$row);
            $writer->addRow($dataRow);
        }

        $writer->close();

        $hasil = [
            'success' => "true",
            'remark' => 'File Download',
            'filename' => 'apservice/z_download/' . $vfilename
        ];

        return json_encode($hasil);
    }
}
