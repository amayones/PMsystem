<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;


class Mrpt_outstanding_pr extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_history":
                return self::read_history($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table('VW_PAYMENT_REQUEST AS A')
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
            A.SYSCREATEUSER,
            FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
            CASE
                WHEN A.PRSTATUS = 'REJECT' THEN '-'
                WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME
                    FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'PR'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL1'
                ))
                ELSE 'Approved'
            END as STDOKUMEN
        ")
            ->leftJoin('CPUSER_DEPARTMENT AS C', function ($join) use ($param) {
                $join->on('A.PRDEPTCODE', '=', 'C.USERDEPT')
                    ->where('C.USERLOGIN', '=', $param['VUSERLOGIN']);
            })
            ->leftJoin('VW_SETTLEMENT AS B', 'A.PRNUMBER', '=', 'B.PRNUMBER')
            ->whereNull('B.PRNUMBER')
            ->where('A.PRDEPTCODE', '=', DB::raw('C.USERDEPT'))
            ->where('A.PRSTATUS', '=', 'POSTING')
            ->where('A.PRAPPROVAL5_USER', '!=', '');



        // Apply filters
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
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }

    public static function read_history($param)
    {
        $query = DB::table('PAYMENT_REQUEST_LOG as A')
            ->select([
                'A.PRID',
                'A.PRNUMBER',
                'A.REMARK',
                'A.CATEGORY',
                'A.SYSCREATEUSER',
                'A.SYSCREATEDATE',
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
                $query->order_by($val['property'], $val['direction']);
            }
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    // public static function download_file($param)
    // {

    //     // Define fields for export
    //     $arr_field = [
    //         'PRNUMBER' => 'PRNUMBER',
    //         'PRDATE' => 'PRDATE',
    //         'PRREMARK' => 'PRREMARK',
    //         'PRCURR' => 'PRCURR',
    //         'PRAMOUNT' => 'PRAMOUNT',
    //         'PRSTATUS' => 'PRSTATUS',
    //         'PRSUPCODE' => 'PRSUPCODE',
    //         'PRSUPNAME' => 'PRSUPNAME',
    //         'STDOKUMEN' => 'STDOKUMEN',
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //     ];

    //     DB::select("
    //             A.PRNUMBER,
    //             A.PRDATE,
    //             A.PRREMARK,
    //             A.PRCURR,
    //             A.PRAMOUNT,
    //             A.PRSTATUS,
    //             A.PRSUPCODE,
    //             A.PRSUPNAME,
    //             CASE
    //                 WHEN A.PRSTATUS='REJECT' THEN '-'
    //                 WHEN A.PRAPPROVAL1_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //                     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //                     INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL1'
    //                 ))
    //                 WHEN A.PRAPPROVAL2_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //                     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //                     INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL2'
    //                 ))
    //                 WHEN A.PRAPPROVAL3_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //                     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //                     INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL3'
    //                 ))
    //                 WHEN A.PRAPPROVAL4_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //                     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //                     INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL4'
    //                 ))
    //                 WHEN A.PRAPPROVAL5_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //                     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //                     INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL5'
    //                 ))

    //                 ELSE 'Approved'
    //             END as STDOKUMEN,
    //             A.SYSCREATEUSER,
    //             FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    //             A.SYSUPDATEUSER,
    //             FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE
    //         ", false);

    //     $this->db->from("VW_PAYMENT_REQUEST A");
    //     $this->db->join("CPUSER_DEPARTMENT C", "A.PRDEPTCODE = C.USERDEPT AND C.USERLOGIN='" . $param['VUSERLOGIN'] . "'", "left");
    //     $this->db->join("VW_SETTLEMENT B", "A.PRNUMBER = B.PRNUMBER", "left");
    //     $this->db->where("
    //             B.PRNUMBER IS NULL AND
    //             A.PRDEPTCODE = C.USERDEPT AND
    //             A.PRSTATUS='POSTING' AND
    //             A.PRAPPROVAL5_USER !=''
    //         ");

    //     // Apply filters
    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $key => $val) {
    //             if (in_array($val['property'], ['SYSCREATEDATE', 'SYSUPDATEDATE'])) {
    //                 $this->db->like("FORMAT(A." . $val['property'] . ", 'yyyy-MM-dd HH:mm:ss')", $val['value']);
    //             } else {
    //                 $this->db->like("UPPER(A." . $val['property'] . ")", strtoupper($val['value']), 'both');
    //             }
    //         }
    //     }

    //     // Execute query
    //     $query = $this->db->get();
    //     $rows = $query->result_array();

    //     // Create Excel file
    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Column headers from the array
    //     $columnIndex = 1;
    //     foreach ($arr_field as $field => $alias) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $field);
    //         $columnIndex++;
    //     }

    //     // Fill data starting from the second row
    //     $rowIndex = 2;
    //     foreach ($rows as $row) {
    //         $columnIndex = 1;
    //         foreach ($arr_field as $field => $alias) {
    //             $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //             $worksheet->setCellValue($columnLetter . $rowIndex, $row[$alias] ?? '');
    //             $columnIndex++;
    //         }
    //         $rowIndex++;
    //     }

    //     // Save the file
    //     $date = new DateTime();
    //     $vfilename = "download_report_by_outstanding_pr_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //     $outputFilePath = FCPATH . '../z_download/' . $vfilename;
    //     $writer = new Xlsx($spreadsheet);
    //     $writer->save($outputFilePath);

    //     // Return result
    //     $hasil = array(
    //         'success' => "true",
    //         'remark' => 'File Download',
    //         'filename' => 'z_download/' . $vfilename
    //     );
    //     return json_encode($hasil);
    // }
}
