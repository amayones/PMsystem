<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mbug_verification
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_bugreport':
                return self::read_bugreport($params);
            case 'read_employee':
                return self::read_employee($params);
            case 'read_status':
                return self::read_status($params);
            case 'proses_insert':
                return self::proses_insert($params);
            case 'proses_edit':
                return self::proses_edit($params);
            case 'proses_delete':
                return self::proses_delete($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                BV.ID,
                BV.BUGREPORTID,
                BR.BUGNO,
                BR.TITLE        AS BUG_TITLE,
                BR.SEVERITY,
                TK.TASKNO,
                P.NAMA_PROJECT,
                BV.VERIFYDATE,
                BV.VERIFIERID,
                E.NAMA_EMPLOYEE AS NAMA_VERIFIER,
                BV.RESULT,
                BV.NOTES,
                BV.STATUSID,
                ST.NAMA_STATUS,
                BV.SYSCREATEUSER AS CREATEUSER,
                BV.SYSCREATEDATE AS CREATEDATE,
                BV.SYSUPDATEUSER AS UPDATEUSER,
                BV.SYSUPDATEDATE AS UPDATEDATE
            FROM T_BUG_VERIFICATION BV
            LEFT JOIN T_BUG_REPORT       BR ON BR.ID = BV.BUGREPORTID
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = BV.VERIFIERID
            LEFT JOIN M_STATUS           ST ON ST.ID = BV.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'BUGNO'         => 'BR.BUGNO',
            'BUG_TITLE'     => 'BR.TITLE',
            'RESULT'        => 'BV.RESULT',
            'NAMA_STATUS'   => 'ST.NAMA_STATUS',
            'NAMA_VERIFIER' => 'E.NAMA_EMPLOYEE',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY BV.ID DESC";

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
                BV.ID,
                BV.BUGREPORTID,
                BR.BUGNO,
                BR.TITLE        AS BUG_TITLE,
                BR.SEVERITY,
                TK.TASKNO,
                P.NAMA_PROJECT,
                BV.VERIFYDATE,
                BV.VERIFIERID,
                E.NAMA_EMPLOYEE AS NAMA_VERIFIER,
                BV.RESULT,
                BV.NOTES,
                BV.STATUSID,
                ST.NAMA_STATUS
            FROM T_BUG_VERIFICATION BV
            LEFT JOIN T_BUG_REPORT       BR ON BR.ID = BV.BUGREPORTID
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = BV.VERIFIERID
            LEFT JOIN M_STATUS           ST ON ST.ID = BV.STATUSID
            WHERE BV.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'            => $row->ID,
                'BUGREPORTID'   => $row->BUGREPORTID,
                'BUGNO'         => $row->BUGNO,
                'BUG_TITLE'     => $row->BUG_TITLE,
                'SEVERITY'      => $row->SEVERITY,
                'TASKNO'        => $row->TASKNO,
                'NAMA_PROJECT'  => $row->NAMA_PROJECT,
                'VERIFYDATE'    => $row->VERIFYDATE,
                'VERIFIERID'    => $row->VERIFIERID,
                'NAMA_VERIFIER' => $row->NAMA_VERIFIER,
                'RESULT'        => $row->RESULT,
                'NOTES'         => $row->NOTES,
                'STATUSID'      => $row->STATUSID,
                'NAMA_STATUS'   => $row->NAMA_STATUS,
            ],
        ]);
    }

    public static function read_bugreport($param)
    {
        $result = DB::select("
            SELECT
                BR.ID,
                BR.BUGNO,
                BR.TITLE,
                BR.SEVERITY,
                TK.TASKNO,
                P.NAMA_PROJECT,
                ST.NAMA_STATUS
            FROM T_BUG_REPORT BR
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_STATUS           ST ON ST.ID = BR.STATUSID
            ORDER BY BR.BUGNO
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_employee($param)
    {
        $result = DB::select("SELECT ID, NIK, NAMA_EMPLOYEE FROM M_EMPLOYEE WHERE ISACTIVE = 'YES' ORDER BY NAMA_EMPLOYEE");
        return json_encode(['success' => 'true', 'Rows' => $result]);
    }

    public static function read_status($param)
    {
        $result = DB::select("SELECT ID, NAMA_STATUS FROM M_STATUS WHERE ISACTIVE = 'YES' ORDER BY NAMA_STATUS");
        return json_encode(['success' => 'true', 'Rows' => $result]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @BUGREPORTID INT,
            @VERIFYDATE  DATE,
            @VERIFIERID  INT,
            @RESULT      VARCHAR(10),
            @NOTES       VARCHAR(MAX),
            @STATUSID    INT;

        SELECT
            @BUGREPORTID = BUGREPORTID,
            @VERIFYDATE  = VERIFYDATE,
            @VERIFIERID  = VERIFIERID,
            @RESULT      = RESULT,
            @NOTES       = NOTES,
            @STATUSID    = STATUSID
        FROM OPENJSON(@VDATA)
        WITH (
            BUGREPORTID INT,
            VERIFYDATE  DATE,
            VERIFIERID  INT,
            RESULT      VARCHAR(10),
            NOTES       VARCHAR(MAX),
            STATUSID    INT
        );

        IF @RESULT NOT IN ('Pass', 'Fail')
        BEGIN
            SELECT 'false' AS success, 'Result harus Pass atau Fail.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO T_BUG_VERIFICATION
                (BUGREPORTID, VERIFYDATE, VERIFIERID, RESULT, NOTES, STATUSID, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@BUGREPORTID, @VERIFYDATE, @VERIFIERID, @RESULT, @NOTES, @STATUSID, @VUSERLOGIN, GETDATE());

            -- Update status bug report sesuai hasil verifikasi
            UPDATE T_BUG_REPORT SET
                STATUSID      = @STATUSID,
                ACTUALDATE    = CASE WHEN @RESULT = 'Pass' THEN @VERIFYDATE ELSE NULL END,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @BUGREPORTID;

            COMMIT;
            SELECT 'true' AS success, 'Data Bug Verification berhasil disimpan.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $param['VUSERLOGIN']]);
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
            @ID          INT,
            @BUGREPORTID INT,
            @VERIFYDATE  DATE,
            @VERIFIERID  INT,
            @RESULT      VARCHAR(10),
            @NOTES       VARCHAR(MAX),
            @STATUSID    INT;

        SELECT
            @ID          = ID,
            @BUGREPORTID = BUGREPORTID,
            @VERIFYDATE  = VERIFYDATE,
            @VERIFIERID  = VERIFIERID,
            @RESULT      = RESULT,
            @NOTES       = NOTES,
            @STATUSID    = STATUSID
        FROM OPENJSON(@VDATA)
        WITH (
            ID          INT,
            BUGREPORTID INT,
            VERIFYDATE  DATE,
            VERIFIERID  INT,
            RESULT      VARCHAR(10),
            NOTES       VARCHAR(MAX),
            STATUSID    INT
        );

        IF @RESULT NOT IN ('Pass', 'Fail')
        BEGIN
            SELECT 'false' AS success, 'Result harus Pass atau Fail.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            UPDATE T_BUG_VERIFICATION SET
                BUGREPORTID   = @BUGREPORTID,
                VERIFYDATE    = @VERIFYDATE,
                VERIFIERID    = @VERIFIERID,
                RESULT        = @RESULT,
                NOTES         = @NOTES,
                STATUSID      = @STATUSID,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            UPDATE T_BUG_REPORT SET
                STATUSID      = @STATUSID,
                ACTUALDATE    = CASE WHEN @RESULT = 'Pass' THEN @VERIFYDATE ELSE NULL END,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @BUGREPORTID;

            COMMIT;
            SELECT 'true' AS success, 'Data Bug Verification berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $param['VUSERLOGIN']]);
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
            IF NOT EXISTS (SELECT 1 FROM T_BUG_VERIFICATION WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_BUG_VERIFICATION WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Bug Verification berhasil dihapus.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['ID' => $ID]);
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
