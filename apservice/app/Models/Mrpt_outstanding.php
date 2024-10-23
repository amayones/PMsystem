<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mrpt_outstanding extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table('VW_PAYMENT_REQUEST as A')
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
                'A.TERBILANG',
                'A.LAMPIRAN',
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
                'A.PAID_STATUS',
                'A.PAID_DATE',
                'A.SYSCREATEUSER',
                DB::raw("FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE"),
                'A.SYSUPDATEUSER',
                DB::raw("FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE"),
                DB::raw("
                CASE
                    WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND MODULNAME = 'PR'
                        AND APPROVAL1 = 'PR_APPROVAL1'
                    ))
                    WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND MODULNAME = 'PR'
                        AND APPROVAL1 = 'PR_APPROVAL2'
                    ))
                    WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND MODULNAME = 'PR'
                        AND APPROVAL1 = 'PR_APPROVAL3'
                    ))
                    WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND MODULNAME = 'PR'
                        AND APPROVAL1 = 'PR_APPROVAL4'
                    ))
                    WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                        AND MODULNAME = 'PR'
                        AND APPROVAL1 = 'PR_APPROVAL5'
                    ))
                    ELSE 'Approved'
                END as STDOKUMEN
            ")
            ])
            ->leftJoin('VW_SETTLEMENT as B', 'A.PRNUMBER', '=', 'B.PRNUMBER')
            ->whereNull('B.PRNUMBER')
            ->where('A.PRSTATUS', 'POSTING')
            ->whereNotNull('A.PRAPPROVAL5_USER');

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $colname = ['SYSUPDATEDATE', 'SYSCREATEDATE'];
                if (in_array($val['property'], $colname)) {
                    $query->whereRaw("FORMAT(A." . $val['property'] . ", 'yyyy-MM-dd HH:mm:ss') LIKE ?", ['%' . $val['value'] . '%']);
                } else {
                    $query->whereRaw("UPPER(A." . $val['property'] . ") LIKE ?", [strtoupper($val['value'])]);
                }
            }
        }

        $count = $query->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
                $query->orderBy("A." . $val['property'], $val['direction']);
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
    //     $arr_field = array(
    //         'PRNUMBER' => 'PRNUMBER',
    //         'PRDATE' => 'PRDATE',
    //         'PRREMARK' => 'PRREMARK',
    //         'PRCURR' => 'PRCURR',
    //         'PRAMOUNT' => 'PRAMOUNT',
    //         'PRSTATUS' => 'PRSTATUS',
    //         'PRSUPNAME' => 'PRSUPNAME',
    //         'PRSUPCODE' => 'PRSUPCODE',
    //         'STDOKUMEN' => 'STDOKUMEN',
    //         'PAID_STATUS' => 'PAID_STATUS',
    //         'PAID_DATE' => 'PAID_DATE',
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //     );

    //     // Initialize query builder
    //     $this->db->select("
    //         A.PRNUMBER,
    //         A.PRDATE,
    //         A.PRREMARK,
    //         A.PRCURR,
    //         A.PRAMOUNT,
    //         A.PRSTATUS,
    //         A.PRSUPNAME,
    //         A.PRSUPCODE,
    //         CASE
    //             WHEN A.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ', (
    //                 SELECT TOP 1 B.USERNAME
    //                 FROM VW_APPROVAL
    //                 INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //                 WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
    //                 AND MODULNAME = 'PR'
    //                 AND APPROVAL1 = 'PR_APPROVAL1'
    //             ))
    //             -- Repeat for other approval users
    //             ELSE 'Approved'
    //         END as STDOKUMEN,
    //         A.PAID_STATUS,
    //         A.PAID_DATE,
    //         A.SYSCREATEUSER,
    //         FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE
    //     ");
    //     $this->db->from('VW_PAYMENT_REQUEST A');
    //     $this->db->join('VW_SETTLEMENT B', 'A.PRNUMBER = B.PRNUMBER', 'left');
    //     $this->db->where('B.PRNUMBER IS NULL');
    //     $this->db->where('A.PRSTATUS', 'POSTING');
    //     $this->db->where('A.PRAPPROVAL5_USER !=', '');

    //     // Apply filters
    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $val) {
    //             if (array_key_exists($val['property'], $arr_field)) {
    //                 $this->db->like('A.' . $val['property'], $val['value']);
    //             }
    //         }
    //     }

    //     // Apply sorting
    //     if (array_key_exists('sort', $param)) {
    //         $keyval = json_decode($param['sort'], true);
    //         foreach ($keyval as $val) {
    //             $this->db->order_by($val['property'], $val['direction']);
    //         }
    //     }

    //     // Apply limit and offset
    //     if (array_key_exists('limit', $param)) {
    //         $this->db->limit($param['limit'], $param['start']);
    //     }

    //     // Get data
    //     $query = $this->db->get();
    //     $rows = $query->result_array();

    //     // Export to Excel
    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Create header columns based on the selected fields
    //     $columnIndex = 1;
    //     foreach ($arr_field as $key => $value) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $value);
    //         $columnIndex++;
    //     }

    //     // Populate data starting from the second row
    //     $rowIndex = 2;
    //     foreach ($rows as $row) {
    //         $columnIndex = 1;
    //         foreach ($arr_field as $key => $value) {
    //             $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //             $worksheet->setCellValue($columnLetter . $rowIndex, $row[$key] ?? '');
    //             $columnIndex++;
    //         }
    //         $rowIndex++;
    //     }

    //     // Save the file
    //     $date = new DateTime();
    //     $vfilename = "download_report_outstanding_pr_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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
