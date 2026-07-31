<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mskill
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_SKILL,
                A.KATEGORI,
                A.ISACTIVE,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_SKILL A
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_SKILL,
                A.KATEGORI,
                A.ISACTIVE
            FROM M_SKILL A
            WHERE A.ID = ?
        ', [$ID]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data Skill tidak ditemukan.',
            ]);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'         => $row->ID,
                'KODE'       => $row->KODE,
                'NAMA_SKILL' => $row->NAMA_SKILL,
                'KATEGORI'   => $row->KATEGORI,
                'ISACTIVE'   => $row->ISACTIVE,
            ],
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @KODE       VARCHAR(30),
            @NAMA_SKILL VARCHAR(150),
            @KATEGORI   VARCHAR(100),
            @ISACTIVE   VARCHAR(10),
            @SEQ        INT;

        SELECT
            @NAMA_SKILL = NAMA_SKILL,
            @KATEGORI   = KATEGORI,
            @ISACTIVE   = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_SKILL VARCHAR(150),
            KATEGORI   VARCHAR(100),
            ISACTIVE   VARCHAR(10)
        );

        SELECT @SEQ = ISNULL(MAX(CAST(SUBSTRING(KODE, 4, LEN(KODE)) AS INT)), 0) + 1 FROM M_SKILL WHERE KODE LIKE 'SKL%' AND ISNUMERIC(SUBSTRING(KODE, 4, LEN(KODE))) = 1;
        SET @KODE = 'SKL' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_SKILL
            (
                KODE,
                NAMA_SKILL,
                KATEGORI,
                ISACTIVE,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_SKILL,
                @KATEGORI,
                @ISACTIVE,
                @VUSERLOGIN,
                GETDATE()
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data Skill berhasil disimpan.' AS message;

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
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @ID         INT,
            @KODE       VARCHAR(30),
            @NAMA_SKILL VARCHAR(150),
            @KATEGORI   VARCHAR(100),
            @ISACTIVE   VARCHAR(10);

        SELECT
            @ID         = ID,
            @KODE       = KODE,
            @NAMA_SKILL = NAMA_SKILL,
            @KATEGORI   = KATEGORI,
            @ISACTIVE   = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID         INT,
            KODE       VARCHAR(30),
            NAMA_SKILL VARCHAR(150),
            KATEGORI   VARCHAR(100),
            ISACTIVE   VARCHAR(10)
        );

        IF EXISTS
        (
            SELECT 1 FROM M_SKILL
            WHERE KODE = @KODE AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Skill sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE M_SKILL SET
                KODE          = @KODE,
                NAMA_SKILL    = @NAMA_SKILL,
                KATEGORI      = @KATEGORI,
                ISACTIVE      = @ISACTIVE,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data Skill tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data Skill berhasil diupdate.' AS message;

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
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_delete($param)
    {
        $ID = $param['ID'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @ID INT = :ID;

        BEGIN TRY

            BEGIN TRAN;

            IF NOT EXISTS
            (
                SELECT 1 FROM M_SKILL WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Skill tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @KODE VARCHAR(30);
            SELECT @KODE = KODE FROM M_SKILL WHERE ID = @ID;

            DELETE FROM M_EMPLOYEE_SKILL WHERE KODE_SKILL = @KODE;
            DELETE FROM M_SKILL WHERE ID = @ID;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Skill berhasil dihapus.' AS message;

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
            'ID' => $ID,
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
