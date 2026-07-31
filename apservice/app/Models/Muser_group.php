<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use Box\Spout\Writer\Common\Creator\WriterEntityFactory;

class Muser_group extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "create_group":
                return self::create_group($param);
            case "delete_group":
                return self::delete_group($param);
            case "list_menuaccess":
                return self::list_menuaccess($param);
            case "update_groupaccess":
                return self::update_groupaccess($param);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $result = DB::select("
           SELECT
            A.DEFID,
            A.DEFMODULE,
            A.DEFCODE
            FROM CPMATRIX A
            WHERE A.DEFMODULE = 'GROUP_USERLOGIN'
        ");

        return json_encode([
            'success' => true,
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function proses_validasi($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
            SET NOCOUNT ON;
            DECLARE @VDATA nvarchar(Max)= :vdata;

            DECLARE
                @DEFCODE varchar(200);

            SELECT
                @DEFCODE = DEFCODE

            FROM OPENJSON(@VDATA) WITH (
                DEFCODE varchar(200)
            );

            -- Validasi kosong
            IF ISNULL(LTRIM(RTRIM(@DEFCODE)), '') = ''

            BEGIN
                SELECT
                    'false' AS success,
                    'Nama group harus diisi.' AS message;
                RETURN;
            END;

            -- Validasi duplikat
            IF EXISTS (
                SELECT 1
                FROM CPMATRIX
                WHERE DEFMODULE = 'GROUP_USERLOGIN'
                AND DEFCODE = @DEFCODE
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Nama group sudah digunakan.' AS message;
                RETURN;
            END;

            SELECT
                'true' AS success,
                'Validasi OK' AS message;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata
        ]);

        return $result;
    }

    public static function create_group($param)
    {
        $validasi = self::proses_validasi($param);

        if ($validasi[0]->success !== 'true') {
            return json_encode($validasi);
        }

        $vdata = $param['vdata'];

        $NSQL = <<<SQL
            SET NOCOUNT ON;
            DECLARE @VDATA    nvarchar(max) = :vdata;
            DECLARE @VUSERLOGIN varchar(50) = :userlogin;
  
            DECLARE
            @DEFCODE varchar(200);

            SELECT
            @DEFCODE = DEFCODE
            FROM OPENJSON(@VDATA) WITH (
                DEFCODE varchar(200)
            );

            BEGIN TRY
                BEGIN TRAN;

                INSERT INTO CPMATRIX
                    (DEFMODULE, DEFCODE, SYSCREATEUSER, SYSCREATEDATE)
                VALUES
                    ('GROUP_USERLOGIN', @DEFCODE, @VUSERLOGIN, GETDATE());

                COMMIT;
                SELECT 'true' AS success, 'Data berhasil disimpan' AS message;
            END TRY
            BEGIN CATCH
                IF XACT_STATE() <> 0 ROLLBACK;
                SELECT 'false' AS success, 'Error: ' + ERROR_MESSAGE() AS message;
            END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode($result);
    }

    public static function delete_group($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
            SET NOCOUNT ON;

            DECLARE @VDATA nvarchar(max) = :vdata;
            DECLARE @VUSERLOGIN varchar(50) = :userlogin;

            DECLARE @DEFID int;

            SELECT
                @DEFID = DEFID

            FROM OPENJSON(@VDATA) WITH (
                DEFID int
            );

            BEGIN TRY
                BEGIN TRAN;

                DELETE FROM CPMATRIX
                WHERE DEFID = @DEFID
                AND DEFMODULE = 'GROUP_USERLOGIN';

                COMMIT;

                SELECT
                    'true' AS success,
                    'Data berhasil dihapus.' AS message;

            END TRY
            BEGIN CATCH
                IF XACT_STATE() <> 0
                    ROLLBACK;

                SELECT
                    'false' AS success,
                    'Error: ' + ERROR_MESSAGE() AS message;
            END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata' => $vdata,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode($result);
    }

    private static function markLeaf(&$nodes)
    {
        foreach ($nodes as &$node) {
            if (empty($node['children'])) {
                $node['leaf'] = true;
                unset($node['children']);
            } else {
                self::markLeaf($node['children']);
            }
        }
    }

    public static function list_menuaccess($param)
    {
        $vDATA = json_decode($param['vdata'], true);
        $vGROUPNAME = $vDATA['GROUPNAME'] ?? '';

        $SQL = "
        WITH TBL_MENU as (
            SELECT A.MCODE,A.MPARRENT,A.MMODULE,A.MNAME,A.MCONTROL,A.MCHILDREN,A.MEXPAND,A.MLEAF,A.MSHORT,A.MALLOWCLICK,A.MQTIP,
            CASE
                WHEN B.DEFSHORT is not NULL THEN B.DEFSHORT
                ELSE 1000
            END as MODULE_SHORT,
            CASE
                WHEN B.DEFNAME is not NULL THEN UPPER(B.DEFNAME)
                ELSE ''
            END as MODULE_NAME
            FROM CPMENU as A
            LEFT JOIN CPMATRIX as B on A.MMODULE = B.DEFCODE AND B.DEFMODULE = 'MODULE MENU'
            ),
            TBL_AKSES as (
            SELECT DISTINCT A.RGROUP,A.RMENUID,B.MPARRENT FROM CPMENUACCESS A
            LEFT JOIN CPMENU as B on A.RMENUID = B.MCODE
            WHERE A.RGROUP=? AND B.MCODE is not NULL
            )
            SELECT A.*,
            CASE
                WHEN B.RMENUID is NOT NULL THEN 'TRUE'
                ELSE 'FALSE'
            END as CHECKED,
            ? as GROUP_USER
            FROM TBL_MENU A
            LEFT JOIN TBL_AKSES B on A.MCODE = B.RMENUID
        ";

        $rows = DB::select($SQL, [$vGROUPNAME, $vGROUPNAME]);

        $map = [];
        foreach ($rows as $row) {
            $map[$row->MCODE] = [
                'text'      => $row->MNAME,
                'checked'   => ($row->CHECKED === 'TRUE'),
                'expanded'  => ($row->MEXPAND == 1 || $row->MEXPAND === 'Y'),
                'MODULE'    => $row->MODULE_NAME,
                'CONTROL'   => $row->MCONTROL,
                'MENUNAME'  => $row->MNAME,
                'CODE'      => $row->MCODE,
                'PARRENT'   => $row->MPARRENT,
                'GROUPNAME' => $vGROUPNAME,
                'children'  => [],
            ];
        }

        $menuTree = [];
        foreach ($rows as $row) {
            if ($row->MPARRENT == '0' || empty($row->MPARRENT)) {
                $menuTree[] = &$map[$row->MCODE];
            } else if (isset($map[$row->MPARRENT])) {
                $map[$row->MPARRENT]['children'][] = &$map[$row->MCODE];
            }
        }

        self::markLeaf($menuTree);

        $moduleMap = [];
        foreach ($menuTree as $menu) {
            $modName = !empty($menu['MODULE']) ? $menu['MODULE'] : 'OTHER';

            if (!isset($moduleMap[$modName])) {
                $moduleMap[$modName] = [
                    'text'      => $modName,
                    'expanded'  => false,
                    'leaf'      => false,
                    'MODULE'    => $modName,
                    'children'  => [],
                    'checked'   => false,
                ];
            }
            $moduleMap[$modName]['children'][] = $menu;
        }

        $finalTree = array_values($moduleMap);

        return json_encode([
            'success' => "true",
            'Rows' => $finalTree,
        ]);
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

    public static function download_file($param)
    {

        $varlike = '';
        $arr_field = [
            'DEFID' => 'DEFID',
            'DEFMODULE' => 'DEFMODULE',
            'GROUPNAME' => 'GROUPNAME'
        ];

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                //$this->db->like(array_search($val['property'],$arr_field),$val['value']);
                $varlike = $varlike . " AND " . array_search($val['property'], $arr_field) . " like '%" . $val['value'] . "%'";
            }
        }

        $SQL = "
        select * from VW_GROUPUSER where
        DEFID<>''
        " . $varlike . "
        ";

        $dateTime = new \DateTime();
        $vfilename = 'download_user_group_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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

    public static function update_groupaccess($param)
    {
        $NSQL = <<<SQL
            SET NOCOUNT ON;
            DECLARE @VJSONDATA nvarchar(max) = :vdata;
            DECLARE @VGROUP_USER varchar(50);
            SELECT TOP 1 @VGROUP_USER=GROUP_USER FROM OPENJSON(@VJSONDATA) WITH
            (
            GROUP_USER varchar(max),
            MCODE varchar(max)
            );

            WITH TBL_JSON as (
            SELECT GROUP_USER,MCODE FROM OPENJSON(@VJSONDATA) WITH
            (
            GROUP_USER varchar(max),
            MCODE varchar(max)
            )
            ),
            TBL_JOIN as (
            SELECT A.GROUP_USER,B.MCODE,B.MMODULE
            FROM TBL_JSON A
            LEFT JOIN CPMENU B on A.MCODE = B.MCODE
            WHERE B.MMODULE is not NULL
            ),
            TARGET as (
            SELECT * FROM CPMENUACCESS WHERE RGROUP=@VGROUP_USER
            )
            MERGE INTO TARGET
            USING TBL_JOIN  SOURCE
            ON TARGET.RGROUP = SOURCE.GROUP_USER AND TARGET.RMODULE = SOURCE.MMODULE AND TARGET.RMENUID = SOURCE.MCODE
            WHEN NOT MATCHED BY TARGET THEN
            INSERT (
            RGROUP,RMODULE,RMENUID
            ) VALUES (
            SOURCE.GROUP_USER,SOURCE.MMODULE,SOURCE.MCODE
            )
            WHEN NOT MATCHED BY SOURCE THEN
            DELETE
            ;

            --===========================
            -- VALIDASI ULANG
            --===========================
            DECLARE @NTBL_ACC as table(
                RGROUP varchar(50),
                RMENUID varchar(20),
                RMODULE varchar(50)
            );
            WITH TBL_ACC as (
            SELECT A.RGROUP,A.RMENUID,B.MPARRENT as MPARRENT1 FROM CPMENUACCESS A
            LEFT JOIN CPMENU B on A.RMENUID = B.MCODE
            WHERE RGROUP=@VGROUP_USER
            ),
            TBL_ACC2 as (
            SELECT A.RGROUP,A.RMENUID,A.MPARRENT1,B.MPARRENT as MPARRENT2 FROM TBL_ACC A
            LEFT JOIN CPMENU B on A.MPARRENT1 = B.MCODE
            WHERE RGROUP=@VGROUP_USER
            ),
            TBL_ACC3 as (
            SELECT A.RGROUP,A.RMENUID,A.MPARRENT1,A.MPARRENT2,B.MPARRENT as MPARRENT3 FROM TBL_ACC2 A
            LEFT JOIN CPMENU B on A.MPARRENT2 = B.MCODE
            WHERE RGROUP=@VGROUP_USER
            ),
            TBL_ACC4 as (
            SELECT A.RGROUP,A.RMENUID,A.MPARRENT1,A.MPARRENT2,A.MPARRENT3,B.MPARRENT as MPARRENT4 FROM TBL_ACC3 A
            LEFT JOIN CPMENU B on A.MPARRENT3 = B.MCODE
            WHERE RGROUP=@VGROUP_USER
            )
            INSERT INTO @NTBL_ACC (RGROUP,RMENUID)
            SELECT RGROUP,RMENUID FROM TBL_ACC4 UNION ALL
            SELECT RGROUP,MPARRENT1 FROM TBL_ACC4 UNION ALL
            SELECT RGROUP,MPARRENT2 FROM TBL_ACC4 UNION ALL
            SELECT RGROUP,MPARRENT3 FROM TBL_ACC4 UNION ALL
            SELECT RGROUP,MPARRENT4 FROM TBL_ACC4 ;

            DELETE FROM @NTBL_ACC WHERE RMENUID is NULL or RMENUID='0';

            UPDATE T SET
            T.RMODULE = S.MMODULE
            FROM @NTBL_ACC T
            INNER JOIN CPMENU S on T.RMENUID = S.MCODE;

            WITH TARGET as (
                SELECT * FROM CPMENUACCESS WHERE RGROUP=@VGROUP_USER
            )
            MERGE INTO TARGET
            USING (
                SELECT DISTINCT RGROUP,RMENUID,RMODULE FROM @NTBL_ACC
                )   SOURCE
            ON TARGET.RGROUP = SOURCE.RGROUP AND TARGET.RMENUID = SOURCE.RMENUID
            WHEN NOT MATCHED BY TARGET THEN
            INSERT (
            RGROUP,RMODULE,RMENUID
            ) VALUES (
            SOURCE.RGROUP,SOURCE.RMODULE,SOURCE.RMENUID
            )
            ;
        SQL;

        DB::statement($NSQL, [
            'vdata' => $param['vdata'] ?? '[]'
        ]);

        $hasil = array(
            'success' => 'true',
            'message' => 'Data berhasil di update'
        );

        return json_encode($hasil);
    }
}