<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Mdoc_pr extends Model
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
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table('VW_PAYMENT_REQUEST AS A')
        ->selectRaw("
            PRID,
            PRNUMBER,
            PRDEPTCODE,
            PRDEPTNAME,
            PRDATE,
            PRSUPDUEDATE,
            PRSUPCODE,
            PRSUPNAME,
            PRPOINVOICE,
            PRPOINVOICE_DATE,
            PRAMOUNT,
            PRCURR,
            PRREMARK,
            PRSTATUS,
            PRPOSTING_USER,
            PRPOSTING_DATE,
            PRCANCEL_USER,
            PRCANCEL_DATE,
            PRAPPROVAL1_USER,
            PRAPPROVAL1_DATE,
            PRAPPROVAL2_USER,
            PRAPPROVAL2_DATE,
            PRAPPROVAL3_USER,
            PRAPPROVAL3_DATE,
            PRAPPROVAL4_USER,
            PRAPPROVAL4_DATE,
            PRAPPROVAL5_USER,
            PRAPPROVAL5_DATE,
            A.SYSCREATEUSER,
            FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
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
        ->join(DB::raw("(SELECT DISTINCT USERLOGIN, DEPTCODE FROM VW_APPROVAL WHERE USERLOGIN = '" . $param['VUSERLOGIN'] . "') AS B"), function($join) {
            $join->on('A.PRDEPTCODE', '=', 'B.DEPTCODE');
        })
        ->where('A.PRSTATUS', 'POSTING');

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
    // public static function download_file($param)
    // {

    //     $varlike = '';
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
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //     );

    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $key => $val) {
    //             //$this->db->like(array_search($val['property'],$arr_field),$val['value']);
    //             $varlike = $varlike . " AND " . array_search($val['property'], $arr_field) . " like '%" . $val['value'] . "%'";
    //         }
    //     }

    //     $this->load->database();
    //     $SQL = "
    //     SELECT
    //     A.PRNUMBER,
    //     A.PRDATE,
    //     A.PRREMARK,
    //     A.PRCURR,
    //     A.PRAMOUNT,
    //     A.PRSTATUS,
    //     A.PRSUPNAME,
    //     A.PRSUPCODE,
    //     CASE
    //         WHEN A.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL1'
    //         )
    //         )
    //         WHEN A.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL2'
    //         )
    //         )
    //         WHEN A.PRAPPROVAL3_USER ='' THEN concat('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL3'
    //         )
    //         )
    //         WHEN A.PRAPPROVAL4_USER ='' THEN concat('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL4'
    //         )
    //         )
    //         WHEN A.PRAPPROVAL5_USER ='' THEN concat('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL5'
    //         )
    //         )
    //         ELSE 'Approved'
    //     END as STDOKUMEN,
    //     A.SYSCREATEUSER,
    //     FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    //     A.SYSUPDATEUSER,
    //     FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE

    //     FROM VW_PAYMENT_REQUEST A
    //     INNER JOIN (select distinct USERLOGIN,DEPTCODE FROM VW_APPROVAL where USERLOGIN='" . $param['VUSERLOGIN'] . "') B ON A.PRDEPTCODE = B.DEPTCODE
    //     WHERE A.PRSTATUS='POSTING'
    //     " . $varlike . "
    //     ";
    //     $query = $this->db->query($SQL);
    //     $rows = $query->result_array();

    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     //nama kolom dari hasil Query
    //     $header = $query->field_data();

    //     // Buat header kolom berdasarkan metadata
    //     $columnIndex = 1;
    //     foreach ($header as $field) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $field->name);
    //         $columnIndex++;
    //     }

    //     // Isi data mulai dari baris ke-2
    //     $rowIndex = 2;
    //     foreach ($rows as $row) {
    //         $columnIndex = 1;
    //         foreach ($row as $cell) {
    //             $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //             $worksheet->setCellValue($columnLetter . $rowIndex, $cell);
    //             $columnIndex++;
    //         }
    //         $rowIndex++;
    //     }

    //     // Save the modified template as a new file
    //     $date   = new DateTime();
    //     $vfilename = "download_pr_documents_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //     $outputFilePath = FCPATH  . '../z_download/' . $vfilename;
    //     $writer = new Xlsx($spreadsheet);
    //     $writer->save($outputFilePath);

    //     $hasil = array(
    //         'success' => "true",
    //         'remark' => 'File Download',
    //         'filename' => 'z_download/' . $vfilename
    //     );
    //     $val  = json_encode($hasil);
    //     return $val;
    // }
}
