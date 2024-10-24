<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mmcostcenter extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "create":
                return self::create($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {

        $query = DB::table("MCOSTCENTER")
            ->select("*");

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], 'LIKE', '%' . $val['value'] . '%');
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
    public static function create($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = [
            'CTCODE' => $vdata['CTCODE'],
            'CTNAME' => $vdata['CTNAME'],
            'SYSCREATEUSER' => $param['VUSERNAME'],
            'SYSCREATEDATE' => DB::raw('GETDATE()')
        ];
        $isExist =  DB::table('MCOSTCENTER')->where("CTCODE", $vdata['CTCODE'])->first();
        if ($isExist) {
            DB::table('MCOSTCENTER')
            ->where("CTCODE", $vdata['CTCODE'])
            ->update(array_filter($field));
            return json_encode([
                'success' => 'true',
                'message' => 'Kode sudah ada, deskripsi berhasil diubah'
            ]);
        }
        $inserted = DB::table('MCOSTCENTER')->insert(array_filter($field));
        if (!$inserted) {
            $out = [
                'success' => 'false',
                'message' => 'Insert Data Failed'
            ];
        } else {
            $out = [
                'success' => 'true',
                'message' => 'Insert Data Success'
            ];
        }
        return json_encode($out);
    }
    public static function updatecc($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = [
            'CTCODE' => $vdata['CTCODE'],
            'CTNAME' => $vdata['CTNAME'],
            'SYSUPDATEUSER' => $param['VUSERNAME'],
            'SYSUPDATEDATE' => DB::raw('GETDATE()')
        ];
        $inserted = DB::table('MCOSTCENTER')
            ->where('CTID', $vdata['CTID'])
            ->update(array_filter($field));
        if (!$inserted) {
            $out = [
                'success' => 'false',
                'message' => 'Update Data Failed'
            ];
        } else {
            $out = [
                'success' => 'true',
                'message' => 'Update Data Success'
            ];
        }

        return json_encode($out);
    }
    public static function edit($param)
    {
        $vdata = $param['data'];
        $row = DB::table('MCOSTCENTER')->where('CTID', $vdata['CTID'])->first();

        $out = [
            'success' => 'true',
            'message' => 'Data Displayed',
            'data' => $row
        ];

        return json_encode($out);
    }
    public static function deletecc($param)
    {
        $vdata = json_decode($param['data'], true);
        $deleted = DB::table('MCOSTCENTER')->where('CTID', $vdata)->delete();

        if (!$deleted) {
            $out = [
                'success' => 'false',
                'message' => 'Delete Data Failed'
            ];
        } else {
            $out = [
                'success' => 'true',
                'message' => 'Delete Data Success'
            ];
        }
        return json_encode($out);
    }
    // public static function download_file($param)
    // {

    //     $varlike = '';
    //     $arr_field = array(
    //         'CTCODE' => 'CTCODE',
    //         'CTNAME' => 'CTNAME',
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //         'SYSUPDATEUSER' => 'SYSUPDATEUSER',
    //         'SYSUPDATEDATE' => 'SYSUPDATEDATE'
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
    //     CTCODE,CTNAME,SYSCREATEUSER,SYSCREATEDATE,SYSUPDATEUSER,SYSUPDATEDATE
    //     FROM MCOSTCENTER
    //     WHERE CTID <> ''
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
    //     $vfilename = "download_costcenter_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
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
