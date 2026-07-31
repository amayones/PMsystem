<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mdepartment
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
        $result = DB::select("
           SELECT
            A.ID,
            A.KODE,
            A.NAMA_DEPARTMENT,
            A.KODE_DIVISI,
            A.SYSCREATEUSER AS CREATEUSER,
            A.SYSCREATEDATE AS CREATEDATE,
            A.SYSUPDATEUSER AS UPDATEUSER,
            A.SYSUPDATEDATE AS UPDATEDATE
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
        $ID = $param['ID'];

        $header = DB::table('M_DEPARTMENT')
            ->where('ID', $ID)
            ->first();

        if (!$header) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data department tidak ditemukan.',
            ]);
        }

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'              => $header->ID,
                'KODE'            => $header->KODE,
                'NAMA_DEPARTMENT' => $header->NAMA_DEPARTMENT,
                'KODE_DIVISI'     => $header->KODE_DIVISI,
            ],
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @KODE            VARCHAR(50),
            @NAMA_DEPARTMENT VARCHAR(200),
            @KODE_DIVISI     VARCHAR(50),
            @SEQ             INT;

        SELECT
            @NAMA_DEPARTMENT = NAMA_DEPARTMENT,
            @KODE_DIVISI     = KODE_DIVISI
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_DEPARTMENT VARCHAR(200),
            KODE_DIVISI     VARCHAR(50)
        );

        SELECT @SEQ = ISNULL(MAX(CAST(SUBSTRING(KODE, 5, LEN(KODE)) AS INT)), 0) + 1 FROM M_DEPARTMENT WHERE KODE LIKE 'DEPT%' AND ISNUMERIC(SUBSTRING(KODE, 5, LEN(KODE))) = 1;
        SET @KODE = 'DEPT' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_DEPARTMENT
            (
                KODE,
                NAMA_DEPARTMENT,
                KODE_DIVISI,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_DEPARTMENT,
                @KODE_DIVISI,
                @VUSERLOGIN,
                GETDATE()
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
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @ID              INT,
            @KODE            VARCHAR(50),
            @NAMA_DEPARTMENT VARCHAR(200),
            @KODE_DIVISI     VARCHAR(50);

        SELECT
            @ID              = ID,
            @KODE            = KODE,
            @NAMA_DEPARTMENT = NAMA_DEPARTMENT,
            @KODE_DIVISI     = KODE_DIVISI
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID              INT,
            KODE            VARCHAR(50),
            NAMA_DEPARTMENT VARCHAR(200),
            KODE_DIVISI     VARCHAR(50)
        );

        IF EXISTS
        (
            SELECT 1
            FROM M_DEPARTMENT
            WHERE KODE = @KODE
            AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Department sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE M_DEPARTMENT
            SET
                KODE            = @KODE,
                NAMA_DEPARTMENT = @NAMA_DEPARTMENT,
                KODE_DIVISI     = @KODE_DIVISI,
                SYSUPDATEUSER   = @VUSERLOGIN,
                SYSUPDATEDATE   = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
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
                SELECT 1
                FROM M_DEPARTMENT
                WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Department tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @KODE VARCHAR(30);
            SELECT @KODE = KODE_DEPARTMENT FROM M_DEPARTMENT WHERE ID = @ID;

            DELETE FROM CPUSER_DEPT WHERE KODE_DEPARTMENT = @KODE OR KODE_DEPT = @KODE;
            DELETE FROM M_DEPARTMENT WHERE ID = @ID;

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
