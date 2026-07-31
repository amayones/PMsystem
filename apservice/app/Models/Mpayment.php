<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mpayment
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_invoice':  return self::read_invoice($params);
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
                PM.ID,
                PM.INVOICEID,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                P.NAMA_PROJECT,
                PM.PAYMENT_DATE,
                PM.AMOUNT,
                PM.PAYMENT_METHOD,
                PM.NOTES,
                PM.SYSCREATEUSER AS CREATEUSER,
                PM.SYSCREATEDATE AS CREATEDATE,
                PM.SYSUPDATEUSER AS UPDATEUSER,
                PM.SYSUPDATEDATE AS UPDATEDATE
            FROM T_PAYMENT PM
            LEFT JOIN T_INVOICE IV ON IV.ID = PM.INVOICEID
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'INVOICE_NO'     => 'IV.INVOICE_NO',
            'NAMA_PROJECT'   => 'P.NAMA_PROJECT',
            'PAYMENT_METHOD' => 'PM.PAYMENT_METHOD',
            'NOTES'          => 'PM.NOTES',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY PM.PAYMENT_DATE DESC, PM.ID DESC";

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
                PM.ID,
                PM.INVOICEID,
                IV.INVOICE_NO,
                IV.AMOUNT       AS INVOICE_AMOUNT,
                P.NAMA_PROJECT,
                PM.PAYMENT_DATE,
                PM.AMOUNT,
                PM.PAYMENT_METHOD,
                PM.NOTES
            FROM T_PAYMENT PM
            LEFT JOIN T_INVOICE IV ON IV.ID = PM.INVOICEID
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            WHERE PM.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'             => $row->ID,
                'INVOICEID'      => $row->INVOICEID,
                'INVOICE_NO'     => $row->INVOICE_NO,
                'INVOICE_AMOUNT' => $row->INVOICE_AMOUNT,
                'NAMA_PROJECT'   => $row->NAMA_PROJECT,
                'PAYMENT_DATE'   => $row->PAYMENT_DATE,
                'AMOUNT'         => $row->AMOUNT,
                'PAYMENT_METHOD' => $row->PAYMENT_METHOD,
                'NOTES'          => $row->NOTES,
            ],
        ]);
    }

    public static function read_invoice($param)
    {
        $result = DB::select("
            SELECT
                IV.ID,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                IV.DUE_DATE,
                P.NAMA_PROJECT,
                IV.AMOUNT,
                ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS PAID_AMOUNT,
                IV.AMOUNT - ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS OUTSTANDING
            FROM T_INVOICE IV
            LEFT JOIN M_PROJECT P ON P.ID = IV.PROJECTID
            ORDER BY IV.INVOICE_DATE DESC, IV.INVOICE_NO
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
            @INVOICEID      INT,
            @PAYMENT_DATE   DATE,
            @AMOUNT         DECIMAL(18,2),
            @PAYMENT_METHOD VARCHAR(50),
            @NOTES          VARCHAR(MAX);

        SELECT
            @INVOICEID      = INVOICEID,
            @PAYMENT_DATE   = PAYMENT_DATE,
            @AMOUNT         = AMOUNT,
            @PAYMENT_METHOD = PAYMENT_METHOD,
            @NOTES          = NOTES
        FROM OPENJSON(@VDATA)
        WITH (
            INVOICEID      INT,
            PAYMENT_DATE   DATE,
            AMOUNT         DECIMAL(18,2),
            PAYMENT_METHOD VARCHAR(50),
            NOTES          VARCHAR(MAX)
        );

        IF @INVOICEID IS NULL
        BEGIN
            SELECT 'false' AS success, 'Invoice wajib dipilih.' AS message;
            RETURN;
        END

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_PAYMENT
                (INVOICEID, PAYMENT_DATE, AMOUNT, PAYMENT_METHOD, NOTES, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@INVOICEID, @PAYMENT_DATE, @AMOUNT, @PAYMENT_METHOD, @NOTES, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Payment berhasil disimpan.' AS message;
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
            @ID             INT,
            @INVOICEID      INT,
            @PAYMENT_DATE   DATE,
            @AMOUNT         DECIMAL(18,2),
            @PAYMENT_METHOD VARCHAR(50),
            @NOTES          VARCHAR(MAX);

        SELECT
            @ID             = ID,
            @INVOICEID      = INVOICEID,
            @PAYMENT_DATE   = PAYMENT_DATE,
            @AMOUNT         = AMOUNT,
            @PAYMENT_METHOD = PAYMENT_METHOD,
            @NOTES          = NOTES
        FROM OPENJSON(@VDATA)
        WITH (
            ID             INT,
            INVOICEID      INT,
            PAYMENT_DATE   DATE,
            AMOUNT         DECIMAL(18,2),
            PAYMENT_METHOD VARCHAR(50),
            NOTES          VARCHAR(MAX)
        );

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_PAYMENT SET
                INVOICEID      = @INVOICEID,
                PAYMENT_DATE   = @PAYMENT_DATE,
                AMOUNT         = @AMOUNT,
                PAYMENT_METHOD = @PAYMENT_METHOD,
                NOTES          = @NOTES,
                SYSUPDATEUSER  = @VUSERLOGIN,
                SYSUPDATEDATE  = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Payment berhasil diupdate.' AS message;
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
            DELETE FROM T_PAYMENT WHERE ID = @ID;
            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk dihapus.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Payment berhasil dihapus.' AS message;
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
