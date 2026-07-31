<?php

namespace App\Models;

use DateTime;
use Exception;
use Illuminate\Support\Facades\DB;
use OpenSpout\Writer\XLSX\Writer as XLSXWriter;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Cell;
use OpenSpout\Common\Entity\Style\Style;
use OpenSpout\Common\Entity\Style\Color;

class Muser_login
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case "read_data":
                return self::read_data($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
           SELECT
            A.USERID AS ID,
            A.USERLOGIN,
            A.USERNAME,
            A.USERPASSWORD,
            A.USERGROUP,
            A.USERDEPT AS DEPARTMENT,
            A.USERACTIVE AS ACTIVE,
            A.SYSCREATEUSER AS CREATEUSER,
            A.SYSCREATEDATE AS CREATEDATE,
            A.SYSUPDATEUSER AS UPDATEUSER,
            A.SYSUPDATEDATE AS UPDATEDATE
            FROM CPUSER A
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'USERLOGIN'  => 'A.USERLOGIN',
            'USERNAME'   => 'A.USERNAME',
            'USERGROUP'  => 'A.USERGROUP',
            'DEPARTMENT' => 'A.USERDEPT',
            'ACTIVE'     => 'A.USERACTIVE',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY A.USERLOGIN";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_usergroup($param)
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
            'success' => "true",
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_department($param)
    {
        $result = DB::select("
           SELECT
            A.ID,
            A.KODE,
            A.NAMA_DEPARTMENT
            FROM M_DEPARTMENT A
        ");

        return json_encode([
            'success' => "true",
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $USERLOGIN = $param['USERLOGIN'];

        $header = DB::table('CPUSER AS A')
            ->leftJoin('M_DEPARTMENT AS B', 'B.KODE', '=', 'A.USERDEPT')
            ->where('A.USERLOGIN', $USERLOGIN)
            ->select(
                'A.USERID',
                'A.USERLOGIN',
                'A.USERNAME',
                'A.USERGROUP',
                'A.USERACTIVE',
                'A.USEREMAIL',
                'A.USERDEPT',
                'B.KODE',
                'B.NAMA_DEPARTMENT'
            )
            ->first();

        $detail = DB::select("
        SELECT
            A.KODE,
            A.NAMA_DEPARTMENT
        FROM M_DEPARTMENT A
        WHERE A.KODE = ?
        ", [$header->USERDEPT]);

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'USERID'       => $header->USERID,
                'USERLOGIN'    => $header->USERLOGIN,
                'USERNAME'     => $header->USERNAME,
                'USERGROUP'    => $header->USERGROUP,
                'USERACTIVE'   => $header->USERACTIVE,
                'USEREMAIL'    => $header->USEREMAIL,
                'USERDEPT'     => $header->USERDEPT,
            ],
            'vdetail' => $detail,
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata   = $param['vdata'];
        $vdetail = $param['vdetail'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VDETAIL NVARCHAR(MAX) = :vdetail;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @USERLOGIN     VARCHAR(50),
            @USERNAME      VARCHAR(200),
            @USERPASSWORD  VARCHAR(100),
            @USERGROUP     VARCHAR(50),
            @USERACTIVE    VARCHAR(10),
            @USEREMAIL     VARCHAR(200),
            @USERDEPT      VARCHAR(20);

        SELECT
            @USERLOGIN    = USERLOGIN,
            @USERNAME     = USERNAME,
            @USERPASSWORD = USERPASSWORD,
            @USERGROUP    = USERGROUP,
            @USERACTIVE   = USERACTIVE,
            @USEREMAIL    = USEREMAIL
        FROM OPENJSON(@VDATA)
        WITH
        (
            USERLOGIN     VARCHAR(50),
            USERNAME      VARCHAR(200),
            USERPASSWORD  VARCHAR(100),
            USERGROUP       VARCHAR(50),
            USERACTIVE    VARCHAR(10),
            USEREMAIL     VARCHAR(200)
        );

        SELECT TOP 1
            @USERDEPT = KODE
        FROM OPENJSON(@VDETAIL)
        WITH
        (
            KODE VARCHAR(20)
        );

        IF EXISTS (
            SELECT 1
            FROM CPUSER
            WHERE USERLOGIN = @USERLOGIN
        )
        BEGIN
            SELECT
                'false' AS success,
                'User Login sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO CPUSER
            (
                USERLOGIN,
                USERNAME,
                USERPASSWORD,
                USERGROUP,
                USERACTIVE,
                USEREMAIL,
                USERDEPT,
                SYSCREATEUSER,
                SYSCREATEDATE,
                BTAPPROVE
            )
            VALUES
            (
                @USERLOGIN,
                @USERNAME,
                dbo.tdk_encrypt(@USERPASSWORD),
                @USERGROUP,
                @USERACTIVE,
                @USEREMAIL,
                @USERDEPT,
                @VUSERLOGIN,
                GETDATE(),
                'NO'
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data berhasil disimpan.' AS message;

        END TRY
        BEGIN CATCH

            IF XACT_STATE() <> 0
                ROLLBACK;

            SELECT
                'false' AS success,
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'vdetail'   => $vdetail,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata   = $param['vdata'];
        $vdetail = $param['vdetail'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VDETAIL NVARCHAR(MAX) = :vdetail;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @USERID        INT,
            @USERLOGIN     VARCHAR(50),
            @USERNAME      VARCHAR(200),
            @USERPASSWORD  VARCHAR(100),
            @USERGROUP     VARCHAR(50),
            @USERACTIVE    VARCHAR(10),
            @USEREMAIL     VARCHAR(200),
            @USERDEPT      VARCHAR(20);

        SELECT
            @USERID       = USERID,
            @USERLOGIN    = USERLOGIN,
            @USERNAME     = USERNAME,
            @USERPASSWORD = USERPASSWORD,
            @USERGROUP    = USERGROUP,
            @USERACTIVE   = USERACTIVE,
            @USEREMAIL    = USEREMAIL
        FROM OPENJSON(@VDATA)
        WITH
        (
            USERID        INT,
            USERLOGIN     VARCHAR(50),
            USERNAME      VARCHAR(200),
            USERPASSWORD  VARCHAR(100),
            USERGROUP     VARCHAR(50),
            USERACTIVE    VARCHAR(10),
            USEREMAIL     VARCHAR(200)
        );

        SELECT TOP 1
            @USERDEPT = KODE
        FROM OPENJSON(@VDETAIL)
        WITH
        (
            KODE VARCHAR(20)
        );

        IF EXISTS
        (
            SELECT 1
            FROM CPUSER
            WHERE USERLOGIN = @USERLOGIN
            AND USERID <> @USERID
        )
        BEGIN
            SELECT
                'false' AS success,
                'User Login sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE CPUSER
            SET
                USERLOGIN      = @USERLOGIN,
                USERNAME       = @USERNAME,
                USERGROUP      = @USERGROUP,
                USERACTIVE     = @USERACTIVE,
                USEREMAIL      = @USEREMAIL,
                USERDEPT       = @USERDEPT,
                SYSUPDATEUSER  = @VUSERLOGIN,
                SYSUPDATEDATE  = GETDATE()
            WHERE USERID = @USERID;

            IF @@ROWCOUNT = 0
            BEGIN
                SELECT
                    'false' AS success,
                    'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            IF(ISNULL(@USERPASSWORD,'') <> '')
            BEGIN
                UPDATE CPUSER
                SET USERPASSWORD = dbo.tdk_encrypt(@USERPASSWORD)
                WHERE USERID = @USERID;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data berhasil diupdate.' AS message;

        END TRY
        BEGIN CATCH

            IF XACT_STATE() <> 0
                ROLLBACK;

            SELECT
                'false' AS success,
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'vdetail'   => $vdetail,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_delete($param)
    {
        $USERID = $param['USERID'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @USERID INT = :USERID;

        BEGIN TRY

            BEGIN TRAN;

            IF NOT EXISTS
            (
                SELECT 1
                FROM CPUSER
                WHERE USERID = @USERID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data user tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @VLOGIN VARCHAR(50);
            SELECT @VLOGIN = USERLOGIN FROM CPUSER WHERE USERID = @USERID;

            DELETE FROM CPUSER_DEPT WHERE USERLOGIN = @VLOGIN;
            DELETE FROM CPUSER_GROUP WHERE USERLOGIN = @VLOGIN;

            DELETE FROM CPUSER WHERE USERID = @USERID;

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
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'USERID' => $USERID,
        ]);

        return json_encode([$result[0]]);
    }

    public static function applyFilter($sql, &$bindings, $param, $columnMap = [])
    {
        $filterRaw = isset($param['filter']) ? $param['filter'] : (isset($param['vfilter']) ? $param['vfilter'] : null);
        if (!empty($filterRaw)) {
            $filters = is_string($filterRaw) ? json_decode($filterRaw, true) : $filterRaw;
            if (is_array($filters)) {
                foreach ($filters as $f) {
                    $prop = isset($f['property']) ? trim($f['property']) : '';
                    $val  = isset($f['value']) ? trim($f['value']) : '';
                    if ($prop !== '' && $val !== '') {
                        $col = isset($columnMap[$prop]) ? $columnMap[$prop] : $prop;
                        if (preg_match('/^[a-zA-Z0-9_\.]+$/', $col)) {
                            $sql .= " AND " . $col . " LIKE ?";
                            $bindings[] = '%' . $val . '%';
                        }
                    }
                }
            }
        }
        return $sql;
    }
}
