<?php

namespace App\Models;

use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mmdepartment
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
        $query = DB::table('VW_DEPARTMENT AS A')
            ->select([
                'A.MODULNAME',
                'A.DEPTCODE',
                'A.DEPTNAME',
                'B.DEFID',
                'B.SYSCREATEDATE',
            'B.SYSCREATEUSER',
                'B.SYSUPDATEDATE',
                'B.SYSUPDATEUSER'
            ])
            ->leftJoin('CPMATRIX AS B', 'A.DEPTCODE', '=', 'B.DEFCODE');

        if (isset($param['keywhere'])) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        if (isset($param['filter'])) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $colname = ['SYSUPDATEDATE', 'SYSCREATEDATE'];
                if (in_array($val['property'], $colname)) {
                    $query->whereRaw("TO_CHAR({$val['property']}, 'YYYY-MM-DD HH24:MI:SS') LIKE ?", ["%{$val['value']}%"]);
                } else {
                    $query->whereRaw("UPPER({$val['property']}) LIKE ?", [strtoupper($val['value'])]);
                }
            }
        }

        $count = $query->count();

        if (isset($param['limit'])) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (isset($param['sort'])) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
                $query->orderBy($val['property'], $val['direction']);
            }
        }

        $rows = $query->get()->toArray();
        return json_encode([
            'TotalRows' => $count,
            'Rows' => $rows,
        ]);
    }

    public static function create($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = [
            'DEFMODULE' => $vdata['DEFMODULE'],
            'DEFCODE' => $vdata['DEFCODE'],
            'DEFNAME' => $vdata['DEFNAME'],
            'SYSCREATEUSER' => $param['VUSERNAME'],
            'SYSCREATEDATE' => date('Y-m-d H:i:s'),
        ];
        $isExist =  DB::table('CPMATRIX')->where("DEFCODE", $vdata['DEFCODE'])->first();
        if ($isExist) {
            DB::table('CPMATRIX')
            ->where("DEFCODE", $vdata['DEFCODE'])
            ->update(array_filter($field));
            return json_encode([
                'success' => 'true',
                'message' => 'Kode sudah ada, deskripsi berhasil diubah'
            ]);
        }
        $result = DB::table('CPMATRIX')->insert($field);

        return json_encode([
            'success' => $result ? 'true' : 'false',
            'message' => $result ? 'Insert Data Success' : 'Insert Data Failed',
        ]);
    }

    public static function update($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = [
            'DEFMODULE' => $vdata['DEFMODULE'],
            'DEFCODE' => $vdata['DEFCODE'],
            'DEFNAME' => $vdata['DEFNAME'],
            'SYSUPDATEUSER' => $param['VUSERNAME'],
            'SYSUPDATEDATE' => Date::now(),
        ];

        $result = DB::table('CPMATRIX')
            ->where('DEFID', $vdata['DEFID'])
            ->update($field);

        return json_encode([
            'success' => $result ? 'true' : 'false',
            'message' => $result ? 'Update Data Success' : 'Update Data Failed',
        ]);
    }

    public static function edit($param)
    {
        $vdata = $param['data'];
        $rows = DB::table('CPMATRIX')->where('DEFID', $vdata['DEFID'])->first();

        return json_encode([
            'success' => 'true',
            'message' => 'Data Displayed',
            'data' => $rows,
        ]);
    }

    public static function delete($param)
    {
        $vdata = json_decode($param['data'], true);

        $result = DB::table('CPMATRIX')->where('DEFID', $vdata)->delete();

        return json_encode([
            'success' => $result ? 'true' : 'false',
            'message' => $result ? 'Delete Data Success' : 'Delete Data Failed',
        ]);
    }

    // public static function download_file($param)
    // {
    //     $varlike = '';
    //     $arr_field = [
    //         'DEPTCODE' => 'DEPTCODE',
    //         'DEPTNAME' => 'DEPTNAME',
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //         'SYSUPDATEUSER' => 'SYSUPDATEUSER',
    //         'SYSUPDATEDATE' => 'SYSUPDATEDATE'
    //     ];

    //     if (isset($param['filter'])) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $val) {
    //             if (array_key_exists($val['property'], $arr_field)) {
    //                 $varlike .= " AND " . $arr_field[$val['property']] . " LIKE '%" . $val['value'] . "%'";
    //             }
    //         }
    //     }

    //     $SQL = "
    //         SELECT
    //             A.DEPTCODE,
    //             A.DEPTNAME,
    //             B.SYSCREATEDATE,
    //             B.SYSCREATEUSER,
    //             B.SYSUPDATEDATE,
    //             B.SYSUPDATEUSER
    //         FROM VW_DEPARTMENT A
    //         LEFT JOIN CPMATRIX B ON A.DEFID = B.DEFID
    //         WHERE 1=1
    //         " . $varlike;

    //     $rows = DB::select($SQL);

    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Buat header kolom berdasarkan metadata
    //     $header = [
    //         'DEPTCODE',
    //         'DEPTNAME',
    //         'SYSCREATEUSER',
    //         'SYSCREATEDATE',
    //         'SYSUPDATEUSER',
    //         'SYSUPDATEDATE'
    //     ];

    //     // Menambahkan header kolom
    //     $columnIndex = 1;
    //     foreach ($header as $field) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $field);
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

    //     // Simpan file dengan nama yang dihasilkan berdasarkan waktu saat ini
    //     $date = Date::now();
    //     $vfilename = "download_department_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //     $outputFilePath = storage_path('app/public/z_download/' . $vfilename);
    //     $writer = new Xlsx($spreadsheet);
    //     $writer->save($outputFilePath);

    //     return json_encode([
    //         'success' => true,
    //         'remark' => 'File Download',
    //         'filename' => 'storage/z_download/' . $vfilename,
    //     ]);
    // }
}
