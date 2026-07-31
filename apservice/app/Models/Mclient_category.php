<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mclient_category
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
            ID,
            KODE,
            NAMA_CATEGORY,
            SYSCREATEUSER AS CREATEUSER,
            SYSCREATEDATE AS CREATEDATE,
            SYSUPDATEUSER AS UPDATEUSER,
            SYSUPDATEDATE AS UPDATEDATE
        FROM M_CLIENT_CATEGORY
        WHERE 1 = 1
        ";

        $bindings = [];

        if (array_key_exists('filter', $param) && !empty($param['filter'])) {
            $filters = json_decode($param['filter'], true);
            if (is_array($filters)) {
                foreach ($filters as $filter) {
                    $property = $filter['property'] ?? '';
                    $value = $filter['value'] ?? '';
                    $operator = $filter['operator'] ?? 'like';

                    if ($property === 'NAMA_CATEGORY' && $value !== '') {
                        if ($operator === 'like') {
                            $sql .= " AND NAMA_CATEGORY LIKE ?";
                            $bindings[] = '%' . $value . '%';
                        } else {
                            $sql .= " AND NAMA_CATEGORY = ?";
                            $bindings[] = $value;
                        }
                    }
                }
            }
        }

        $sql .= " ORDER BY NAMA_CATEGORY";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success' => "true",
            'Rows' => $result,
            'TotalRows' => count($result),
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
            @KODE VARCHAR(50),
            @NAMA_CATEGORY VARCHAR(200);

        SELECT
            @NAMA_CATEGORY = NAMA_CATEGORY
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_CATEGORY VARCHAR(200)
        );

        SET @KODE =
            UPPER(LEFT(REPLACE(@NAMA_CATEGORY,' ',''),4))
            + RIGHT('0000' + CAST(ABS(CHECKSUM(NEWID())) % 10000 AS VARCHAR(4)),4);

        WHILE EXISTS
        (
            SELECT 1
            FROM M_CLIENT_CATEGORY
            WHERE KODE = @KODE
        )
        BEGIN
            SET @KODE =
                UPPER(LEFT(REPLACE(@NAMA_CATEGORY,' ',''),4))
                + RIGHT('0000' + CAST(ABS(CHECKSUM(NEWID())) % 10000 AS VARCHAR(4)),4);
        END;

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_CLIENT_CATEGORY
            (
                KODE,
                NAMA_CATEGORY,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_CATEGORY,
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
                FROM M_CLIENT_CATEGORY
                WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Client Category tidak ditemukan.' AS message;
                RETURN;
            END

            IF EXISTS
            (
                SELECT 1
                FROM M_CLIENT
                WHERE KODE_CATEGORY = (SELECT KODE FROM M_CLIENT_CATEGORY WHERE ID = @ID)
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Category tidak dapat dihapus, masih digunakan oleh data Client.' AS message;
                RETURN;
            END

            DELETE FROM M_CLIENT_CATEGORY
            WHERE ID = @ID;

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
}
