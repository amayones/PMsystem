<?php

namespace App\Models;

use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\LazyCollection;

use Box\Spout\Writer\Common\Creator\WriterEntityFactory;

class Mmdepartment
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "list_groupdepartment":
                return self::list_groupdepartment($param);
            case "read_dept_approval":
                return self::read_dept_approval($param);
            case "list_userapproval":
                return self::list_userapproval($param);
            case "process_data":
                return self::process_data($param);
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

    public static function list_groupdepartment($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $query = DB::table("VW_DEPARTMENT as A")
            ->select(["A.*", "B.USERLOGIN", "B.USERDEPT"])
            ->leftJoin('CPUSER_DEPARTMENT as B', 'A.DEPTCODE', '=', 'B.USERDEPT')
            ->where("B.USERLOGIN", $vdata['USERLOGIN']);

        $rows = $query->get();
        return json_encode($rows);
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
        DB::table('CPUSER_DEPARTMENT')->where('USERDEPT', $vdata)->delete();

        return json_encode([
            'success' => $result ? 'true' : 'false',
            'message' => $result ? 'Delete Data Success' : 'Delete Data Failed',
        ]);
    }

    public static function read_dept_approval($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $SQL = "
        SELECT
        A.DEFID,
        A.DEPTCODE,
        A.MODULNAME as MODULENAME,
        A.APPROVAL1,
        CONCAT('COLUMN_',
			CASE
				WHEN A.APPROVAL1 like '%PR_APPROVAL1%' THEN REPLACE('1', '', '')
                WHEN A.APPROVAL1 like '%PR_APPROVAL2%' THEN REPLACE('2', '', '')
                WHEN A.APPROVAL1 like '%PR_APPROVAL3%' THEN REPLACE('3', '', '')
                WHEN A.APPROVAL1 like '%PR_APPROVAL4%' THEN REPLACE('4', '', '')
                WHEN A.APPROVAL1 like '%PR_APPROVAL5%' THEN REPLACE('5', '', '')
                ELSE '0'
			END
        ) as  APPROVAL,
        A.USERLOGIN,
        B.USERNAME FROM VW_APPROVAL as A
        LEFT JOIN CPUSER B on A.USERLOGIN = B.USERLOGIN
        WHERE A.MODULNAME='" . $vdata['MODULENAME'] . "' AND A.DEPTCODE='" . $vdata['DEPTCODE'] . "'
        ";

        $result = DB::select($SQL);
        return json_encode($result);
    }

    public static function list_userapproval($param)
    {
        $SQL = "
        select USERLOGIN,USERNAME,USERGROUP,USERACTIVE FROM CPUSER where USERACTIVE='YES'
        ";

        $result = DB::select($SQL);
        return json_encode($result);
    }

    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_MDEPARTMENT
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?
        ";
        $data = [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
        ];
        $result = DB::select($SQL_CALLSP, $data);
        return json_encode($result);
    }

    // public static function update_approvalmatrix($param)
    // {
    //     try {
    //         $vdata = json_decode($param['vdata'], true);

    //         $userLogin = $vdata[0]['VUSERLOGIN'] ?? null;
    //         $module = $param['module'] ?? null;

    //         DB::beginTransaction();

    //         $approvalData = collect($vdata)->map(function ($item) use ($userLogin, $module) {
    //             return [
    //                 'userlogin' => $item['USERLOGIN'],
    //                 'username' => $item['USERNAME'],
    //                 'deptcode' => $item['DEPTCODE'],
    //                 'modulename' => $item['MODULENAME'],
    //                 'approval' => $item['APPROVAL'],
    //                 'module' => $module
    //             ];
    //         });

    //         foreach ($approvalData as $data) {
    //             DB::table('cpmatrix')->updateOrInsert(
    //                 [
    //                     'defmodule' => 'GROUP_APPROVE',
    //                     'defcode' => $data['module'],
    //                     'defname' => $data['deptcode'],
    //                     'defval1' => $data['userlogin'],
    //                     'defval2' => $data['approval']
    //                 ],
    //                 [
    //                     'syscreateuser' => $userLogin,
    //                     'syscreatedate' => new \DateTime(),
    //                     'sysupdateuser' => $userLogin,
    //                     'sysupdatedate' => new \DateTime(),
    //                 ]
    //             );
    //         }

    //         DB::table('cpmatrix')
    //         ->where('defmodule', 'GROUP_APPROVE')
    //         ->where('defcode', $module)
    //             ->where('defname',  $vdata[0]['DEPTCODE'])
    //             ->whereNotIn('defval1', $approvalData->pluck('userlogin')->toArray())
    //             ->delete();

    //         foreach ($approvalData as $data) {
    //             DB::table('cpuser_department')->insert(
    //                 [
    //                     'userdept' => $data['deptcode'],
    //                     'userlogin' => $data['userlogin']
    //                 ]
    //             );
    //         }

    //         DB::table('cpuser_department')
    //         ->where('userlogin', $userLogin)
    //             ->whereNotIn('userdept', $approvalData->pluck('deptcode')->toArray())
    //             ->delete();

    //         DB::commit();

    //         return json_encode([0 => [
    //             'success' => 'true',
    //             'message' => 'Data berhasil disimpan'
    //         ]]);
    //     } catch (\Exception $e) {
    //         DB::rollBack();
    //         return json_encode([0 => [
    //             'success' => 'false',
    //             'message' => 'Error: ' . $e->getMessage()
    //         ]]);
    //     }
    // }

    public static function download_file($param)
    {
        $varlike = '';
        $arr_field = [
            'DEPTCODE' => 'DEPTCODE',
            'DEPTNAME' => 'DEPTNAME',
            'SYSCREATEUSER' => 'SYSCREATEUSER',
            'SYSCREATEDATE' => 'SYSCREATEDATE',
            'SYSUPDATEUSER' => 'SYSUPDATEUSER',
            'SYSUPDATEDATE' => 'SYSUPDATEDATE'
        ];

        if (isset($param['filter'])) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                if (array_key_exists($val['property'], $arr_field)) {
                    $varlike .= " AND " . $arr_field[$val['property']] . " LIKE '%" . $val['value'] . "%'";
                }
            }
        }

        $SQL = "
            SELECT
                A.DEPTCODE,
                A.DEPTNAME

            FROM VW_DEPARTMENT A
            LEFT JOIN CPMATRIX B ON A.DEFID = B.DEFID
            WHERE 1=1
            " . $varlike;

        $dateTime = new \DateTime();
        $vfilename = 'download_department_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
        $directoryPath = base_path('z_download');

        if (!is_dir($directoryPath)) {
            mkdir($directoryPath, 0775, true);
        }

        $filepath = $directoryPath . '/' . $vfilename;

        $rows = DB::select($SQL);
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
