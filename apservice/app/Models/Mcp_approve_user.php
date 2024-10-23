<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mcp_approve_user extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_approval_pr":
                return self::read_approval_pr($param);
            case "read_approval_st":
                return self::read_approval_st($param);
            case "read_approval_receipt":
                return self::read_approval_receipt($param);
            case "read_approval_shortage":
                return self::read_approval_shortage($param);
            default:
                return false;
        }
    }

    public static function read_approval_pr($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "PR", "USERLOGIN" => $vdata['USERLOGIN']]);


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
    public static function read_approval_st($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "SETTLEMENT", "USERLOGIN" => $vdata['USERLOGIN']]);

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
    public static function read_approval_receipt($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "RECEIPT", "USERLOGIN" => $vdata['USERLOGIN']]);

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
    public static function read_approval_shortage($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "SHORTAGE", "USERLOGIN" => $vdata['USERLOGIN']]);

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
            })
            ->whereIn("A.USERGROUP", ['GROUP_APPROVE', 'GROUP_SECTION']);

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
        $SQL_CALLSP = "EXEC SP_PROCESS_CP_APPROVE_USER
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
    //         'USERLOGIN' => 'USERLOGIN',
    //         'USERNAME' => 'USERNAME',
    //         'USERGROUP' => 'USERGROUP',
    //         'USEREMAIL' => 'USEREMAIL',
    //         'USERDEPT' => 'USERDEPT',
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
    //     SELECT USERLOGIN,USERNAME,USERGROUP,USEREMAIL,USERDEPT,USERACTIVE
    //     FROM CPUSER WHERE USERGROUP IN ('GROUP_APPROVE','GROUP_SECTION')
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
    //     $vfilename = "download_approve_by_user_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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
