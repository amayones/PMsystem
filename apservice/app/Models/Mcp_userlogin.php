<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mcp_userlogin extends Model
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
        $query = DB::table("CPUSER as A")
        ->select([
            "A.*",
            "B.DEPTCODE",
            "B.DEPTNAME"
        ])
            ->leftJoin('VW_DEPARTMENT as B', function ($join) use ($param) {
                $join->on('A.USERDEPT', '=', 'B.DEPTCODE');
            });

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
        $SQL_CALLSP = "EXEC SP_PROCESS_CP_USERLOGIN
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?
        ";
        $data = [
            $param['VUSERLOGIN'] ?? "",
            $param['module'] ?? "",
            $param['vdata'] ?? '{}'
        ];
        $result = DB::select($SQL_CALLSP, $data);
        return json_encode($result);
    }
    // public static function download_file($param)
    // {

    //     $varlike = '';
    //     $arr_field = array(
    //         'USERGROUP' => 'USERGROUP',
    //         'USERLOGIN' => 'USERLOGIN',
    //         'USERNAME' => 'USERNAME',
    //         'DEPTCODE' => 'DEPTCODE',
    //         'DEPTNAME' => 'DEPTNAME',
    //         'USEREMAIL' => 'USEREMAIL',
    //         'USERACTIVE' => 'USERACTIVE'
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
    //     A.USERGROUP,A.USERLOGIN,A.USERNAME,A.USEREMAIL,A.USERACTIVE,
    //     B.DEPTCODE,B.DEPTNAME
    //     FROM CPUSER A
    //     LEFT JOIN VW_DEPARTMENT B ON A.USERDEPT = B.DEPTCODE
    //     WHERE DEFID<>''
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
    //     $vfilename = "download_user_login_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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
