<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mdoc_outstanding extends Model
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
                WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'PR' AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'PR' AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'PR' AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'PR' AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'PR' AND APPROVAL1 = 'PR_APPROVAL5'
                ))
                ELSE 'Approved'
            END as STDOKUMEN
        ")
            ->leftJoin('VW_SETTLEMENT AS B', 'A.PRNUMBER', '=', 'B.PRNUMBER')
            ->join(DB::raw("(SELECT DISTINCT USERLOGIN, DEPTCODE FROM VW_APPROVAL WHERE USERLOGIN = '" . $param['VUSERLOGIN'] . "') AS C"), function ($join) {
                $join->on('A.PRDEPTCODE', '=', 'C.DEPTCODE');
            })
            ->whereNull('B.PRNUMBER')
            ->where('A.PRSTATUS', 'POSTING')
            ->where('A.PRAPPROVAL5_USER', '!=', '');


        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $query->where("A." . $val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy("A." . $val["property"], $val['direction']);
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
    public static function read_history($param)
    {
        $vdata = json_decode($param['vdata'], true);

        $query = DB::table("PAYMENT_REQUEST_LOG as A")
            ->select([
                "A.PRID",
                "A.PRNUMBER",
                "A.REMARK",
                "A.CATEGORY",
                "A.SYSCREATEUSER",
                "A.SYSCREATEDATE"
            ])
            ->where("A.PRNUMBER", $vdata['PRNUMBER']);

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
    // public static function download_file($param)
    // {
    //     $this->load->database();

    //     // Define fields for export
    //     $arr_field = array(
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
    //     );

    //     // Build query with filters
    //     $this->db->select("
    //     A.PRNUMBER,
    //     A.PRDATE,
    //     A.PRREMARK,
    //     A.PRCURR,
    //     A.PRAMOUNT,
    //     A.PRSTATUS,
    //     A.PRSUPCODE,
    //     A.PRSUPNAME,
    //     CASE
    //         WHEN A.PRSTATUS='REJECT' THEN '-'
    //         WHEN A.PRAPPROVAL1_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL1'
    //         ))
    //         WHEN A.PRAPPROVAL2_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL2'
    //         ))
    //         WHEN A.PRAPPROVAL3_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL3'
    //         ))
    //         WHEN A.PRAPPROVAL4_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL4'
    //         ))
    //         WHEN A.PRAPPROVAL5_USER ='' THEN CONCAT('Waiting For Approval: ', (
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL5'
    //         ))

    //         ELSE 'Approved'
    //     END AS STDOKUMEN,
    //     A.SYSCREATEUSER,
    //     FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSCREATEDATE,
    //     A.SYSUPDATEUSER,
    //     FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') AS SYSUPDATEDATE
    // ", false);

    //     $this->db->from("VW_PAYMENT_REQUEST A");
    //     $this->db->join("CPUSER_DEPARTMENT C", "A.PRDEPTCODE = C.USERDEPT AND C.USERLOGIN='" . $this->db->escape_str($param['VUSERLOGIN']) . "'", "left");
    //     $this->db->join("VW_SETTLEMENT B", "A.PRNUMBER = B.PRNUMBER", "left");
    //     $this->db->where("
    //     B.PRNUMBER IS NULL AND
    //     A.PRDEPTCODE = C.USERDEPT AND
    //     A.PRSTATUS='POSTING' AND
    //     A.PRAPPROVAL5_USER !=''
    // ");

    //     // Apply filters
    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $val) {
    //             if (isset($val['property']) && isset($val['value'])) {
    //                 $field = $val['property'];
    //                 $value = $val['value'];
    //                 if (in_array($field, array_keys($arr_field))) {
    //                     if ($field == 'SYSCREATEDATE' || $field == 'SYSUPDATEDATE') {
    //                         $this->db->like("FORMAT(A." . $field . ", 'yyyy-MM-dd HH:mm:ss')", $value);
    //                     } else {
    //                         $this->db->like("UPPER(A." . $field . ")", strtoupper($value), 'both');
    //                     }
    //                 }
    //             }
    //         }
    //     }

    //     // Execute the query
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
    //     try {
    //         $date = new DateTime();
    //         $vfilename = "download_report_by_outstanding_pr_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //         $outputFilePath = FCPATH . '../z_download/' . $vfilename;
    //         $writer = new Xlsx($spreadsheet);
    //         $writer->save($outputFilePath);
    //     } catch (Exception $e) {
    //         log_message('error', 'Failed to save Excel file: ' . $e->getMessage());
    //         return json_encode(array('success' => 'false', 'remark' => 'Failed to save Excel file.'));
    //     }

    //     // Return result
    //     $hasil = array(
    //         'success' => "true",
    //         'remark' => 'File Download',
    //         'filename' => 'z_download/' . $vfilename
    //     );
    //     return json_encode($hasil);
    // }
}
