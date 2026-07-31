<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_budget
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_project':  return self::read_project($params);
            case 'proses_insert': return self::proses_insert($params);
            case 'proses_edit':   return self::proses_edit($params);
            case 'proses_delete': return self::proses_delete($params);
            default: return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                PB.ID,
                PB.PROJECTID,
                P.KODE          AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PB.BUDGET_TYPE,
                PB.AMOUNT,
                PB.DESCRIPTION,
                PB.SYSCREATEUSER AS CREATEUSER,
                PB.SYSCREATEDATE AS CREATEDATE,
                PB.SYSUPDATEUSER AS UPDATEUSER,
                PB.SYSUPDATEDATE AS UPDATEDATE
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN M_PROJECT P ON P.ID = PB.PROJECTID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'BUDGET_TYPE'  => 'PB.BUDGET_TYPE',
            'DESCRIPTION'  => 'PB.DESCRIPTION',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY PB.ID DESC";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $result = DB::select("
            SELECT
                PB.ID,
                PB.PROJECTID,
                P.KODE          AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PB.BUDGET_TYPE,
                PB.AMOUNT,
                PB.DESCRIPTION
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN M_PROJECT P ON P.ID = PB.PROJECTID
            WHERE PB.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'           => $row->ID,
                'PROJECTID'    => $row->PROJECTID,
                'KODE_PROJECT' => $row->KODE_PROJECT,
                'NAMA_PROJECT' => $row->NAMA_PROJECT,
                'BUDGET_TYPE'  => $row->BUDGET_TYPE,
                'AMOUNT'       => $row->AMOUNT,
                'DESCRIPTION'  => $row->DESCRIPTION,
            ],
        ]);
    }

    public static function read_project($param)
    {
        $result = DB::select("
            SELECT ID, KODE, NAMA_PROJECT
            FROM M_PROJECT
            WHERE ISACTIVE = 'YES'
            ORDER BY KODE
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function proses_insert($param)
    {
        $vdata      = $param['vdata'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @PROJECTID   INT,
            @BUDGET_TYPE VARCHAR(100),
            @AMOUNT      DECIMAL(18,2),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @PROJECTID   = PROJECTID,
            @BUDGET_TYPE = BUDGET_TYPE,
            @AMOUNT      = AMOUNT,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTID   INT,
            BUDGET_TYPE VARCHAR(100),
            AMOUNT      DECIMAL(18,2),
            DESCRIPTION VARCHAR(MAX)
        );

        IF @PROJECTID IS NULL
        BEGIN
            SELECT 'false' AS success, 'Project wajib dipilih.' AS message;
            RETURN;
        END

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_PROJECT_BUDGET
                (PROJECTID, BUDGET_TYPE, AMOUNT, DESCRIPTION, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTID, @BUDGET_TYPE, @AMOUNT, @DESCRIPTION, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Budget berhasil disimpan.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $VUSERLOGIN]);
        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata      = $param['vdata'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @ID          INT,
            @PROJECTID   INT,
            @BUDGET_TYPE VARCHAR(100),
            @AMOUNT      DECIMAL(18,2),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @ID          = ID,
            @PROJECTID   = PROJECTID,
            @BUDGET_TYPE = BUDGET_TYPE,
            @AMOUNT      = AMOUNT,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            ID          INT,
            PROJECTID   INT,
            BUDGET_TYPE VARCHAR(100),
            AMOUNT      DECIMAL(18,2),
            DESCRIPTION VARCHAR(MAX)
        );

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_PROJECT_BUDGET SET
                PROJECTID     = @PROJECTID,
                BUDGET_TYPE   = @BUDGET_TYPE,
                AMOUNT        = @AMOUNT,
                DESCRIPTION   = @DESCRIPTION,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Budget berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $VUSERLOGIN]);
        return json_encode([$result[0]]);
    }

    public static function proses_delete($param)
    {
        $ID         = $param['ID'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @ID         INT         = :ID;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        BEGIN TRY
            BEGIN TRAN;
            DELETE FROM T_PAYMENT WHERE INVOICEID IN (SELECT ID FROM T_INVOICE WHERE BUDGETID = @ID);
            DELETE FROM T_INVOICE WHERE BUDGETID = @ID;
            DELETE FROM T_PROJECT_BUDGET WHERE ID = @ID;
            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk dihapus.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Budget berhasil dihapus.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['ID' => $ID, 'userlogin' => $VUSERLOGIN]);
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
