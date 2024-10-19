<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;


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
            FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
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
        ")
        ->leftJoin('CPUSER_DEPARTMENT AS B', function($join) use ($param) {
            $join->on('A.PRDEPTCODE', '=', 'B.USERDEPT')
                ->where('B.USERLOGIN', '=', $param['VUSERLOGIN']);
        })
        ->where('A.PRDEPTCODE', '=', DB::raw('B.USERDEPT'))
        ->whereNotIn('A.PRSTATUS', ['OPEN', 'REVISE']);


        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->like("A." . $val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->like("A." . $val['property'], $val['value']);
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
    //         'PAID_STATUS' => 'PAID_STATUS',
    //         'PAID_DATE' => 'PAID_DATE',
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
    //         WHEN A.PRSTATUS='REJECT' THEN '-'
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
    //     A.PAID_STATUS,
    //     A.PAID_DATE,
    //     A.SYSCREATEUSER,
    //     FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    //     A.SYSUPDATEUSER,
    //     FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE

    //     FROM VW_PAYMENT_REQUEST A
    //     LEFT JOIN CPUSER_DEPARTMENT B ON A.PRDEPTCODE = B.USERDEPT AND B.USERLOGIN='" . $param['VUSERLOGIN'] . "'
    //     WHERE
    //     A.PRDEPTCODE =B.USERDEPT AND
    //     A.PRSTATUS!='OPEN' AND
    //     A.PRSTATUS!='REVISE'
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
    //     $vfilename = "download_report__by_pr_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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

    // public static function download_file_detail($param)
    // {
    //     $this->load->database();

    //     // Ambil data filter dari parameter
    //     $filters = json_decode($param['filter'], true);

    //     // Bangun filter query berdasarkan nilai yang ada di form
    //     $filterQuery = '';
    //     if (isset($filters['PRNUMBER']) && !empty($filters['PRNUMBER'])) {
    //         $filterQuery .= " AND A.PRNUMBER = '" . $filters['PRNUMBER'] . "'";
    //     }
    //     if (isset($filters['PRSUPCODE']) && !empty($filters['PRSUPCODE'])) {
    //         $filterQuery .= " AND A.PRSUPCODE = '" . $filters['PRSUPCODE'] . "'";
    //     }
    //     // Tambahkan filter lain sesuai dengan form
    //     // ...

    //     $SQL = "
    // SELECT
    // A.PRNUMBER,
    // A.PRDATE,
    // A.PRREMARK,
    // A.PRCURR,
    // A.PRAMOUNT,
    // A.PRSTATUS,
    // A.PRSUPNAME,
    // A.PRSUPCODE,
    // CASE
    //     WHEN A.PRSTATUS='REJECT' THEN '-'
    //     WHEN A.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL1'
    //     )
    //     )
    //     WHEN A.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL2'
    //     )
    //     )
    //     -- Tambahkan conditional approval lainnya sesuai dengan kebutuhan
    //     ELSE 'Approved'
    // END as STDOKUMEN,
    // A.PAID_STATUS,
    // A.PAID_DATE,
    // A.SYSCREATEUSER,
    // FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    // A.SYSUPDATEUSER,
    // FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE

    // FROM VW_PAYMENT_REQUEST A
    // LEFT JOIN CPUSER_DEPARTMENT B ON A.PRDEPTCODE = B.USERDEPT AND B.USERLOGIN='" . $param['VUSERLOGIN'] . "'
    // WHERE
    // A.PRDEPTCODE =B.USERDEPT AND
    // A.PRSTATUS!='OPEN' AND
    // A.PRSTATUS!='REVISE'
    // " . $filterQuery . "
    // ";

    //     $query = $this->db->query($SQL);
    //     $rows = $query->result_array();

    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Nama kolom dari hasil Query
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

    //     // Simpan file
    //     $date   = new DateTime();
    //     $vfilename = "download_report_by_pr_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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
