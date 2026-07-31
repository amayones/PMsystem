<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtesting_result
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_testcase':
                return self::read_testcase($params);
            case 'read_employee':
                return self::read_employee($params);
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
                TR.ID,
                TR.TESTCASEID,
                TC.TESTNO,
                TC.TESTNAME,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                TR.TESTDATE,
                TR.TESTERID,
                E.NAMA_EMPLOYEE  AS NAMA_TESTER,
                TR.RESULT,
                TR.ACTUALRESULT,
                TR.NOTES,
                TR.SYSCREATEUSER AS CREATEUSER,
                TR.SYSCREATEDATE AS CREATEDATE,
                TR.SYSUPDATEUSER AS UPDATEUSER,
                TR.SYSUPDATEDATE AS UPDATEDATE
            FROM T_TESTING_RESULT TR
            LEFT JOIN T_TEST_CASE        TC ON TC.ID = TR.TESTCASEID
            LEFT JOIN T_TASK             TK ON TK.ID = TC.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = TR.TESTERID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'TESTNO'      => 'TC.TESTNO',
            'TESTNAME'    => 'TC.TESTNAME',
            'RESULT'      => 'TR.RESULT',
            'NAMA_TESTER' => 'E.NAMA_EMPLOYEE',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY TR.ID DESC";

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
                TR.ID,
                TR.TESTCASEID,
                TC.TESTNO,
                TC.TESTNAME,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                TR.TESTDATE,
                TR.TESTERID,
                E.NAMA_EMPLOYEE  AS NAMA_TESTER,
                TR.RESULT,
                TR.ACTUALRESULT,
                TR.NOTES
            FROM T_TESTING_RESULT TR
            LEFT JOIN T_TEST_CASE        TC ON TC.ID = TR.TESTCASEID
            LEFT JOIN T_TASK             TK ON TK.ID = TC.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = TR.TESTERID
            WHERE TR.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'           => $row->ID,
                'TESTCASEID'   => $row->TESTCASEID,
                'TESTNO'       => $row->TESTNO,
                'TESTNAME'     => $row->TESTNAME,
                'TASKNO'       => $row->TASKNO,
                'NAMA_PROJECT' => $row->NAMA_PROJECT,
                'NAMA_MILESTONE' => $row->NAMA_MILESTONE,
                'TESTDATE'     => $row->TESTDATE,
                'TESTERID'     => $row->TESTERID,
                'NAMA_TESTER'  => $row->NAMA_TESTER,
                'RESULT'       => $row->RESULT,
                'ACTUALRESULT' => $row->ACTUALRESULT,
                'NOTES'        => $row->NOTES,
            ],
        ]);
    }

    public static function read_testcase($param)
    {
        $result = DB::select("
            SELECT
                TC.ID,
                TC.TESTNO,
                TC.TESTNAME,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                ST.NAMA_STATUS
            FROM T_TEST_CASE TC
            LEFT JOIN T_TASK             TK ON TK.ID = TC.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TC.STATUSID
            ORDER BY TC.TESTNO
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_employee($param)
    {
        $result = DB::select("SELECT ID, NIK, NAMA_EMPLOYEE FROM M_EMPLOYEE WHERE ISACTIVE = 'YES' ORDER BY NAMA_EMPLOYEE");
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
            @TESTCASEID  INT,
            @TESTDATE    DATE,
            @TESTERID    INT,
            @RESULT      VARCHAR(10),
            @ACTUALRESULT VARCHAR(MAX),
            @NOTES       VARCHAR(MAX);

        SELECT
            @TESTCASEID   = TESTCASEID,
            @TESTDATE     = TESTDATE,
            @TESTERID     = TESTERID,
            @RESULT       = RESULT,
            @ACTUALRESULT = ACTUALRESULT,
            @NOTES        = NOTES
        FROM OPENJSON(@VDATA)
        WITH (
            TESTCASEID   INT,
            TESTDATE     DATE,
            TESTERID     INT,
            RESULT       VARCHAR(10),
            ACTUALRESULT VARCHAR(MAX),
            NOTES        VARCHAR(MAX)
        );

        IF @RESULT NOT IN ('Pass', 'Fail')
        BEGIN
            SELECT 'false' AS success, 'Result harus Pass atau Fail.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO T_TESTING_RESULT
                (TESTCASEID, TESTDATE, TESTERID, RESULT, ACTUALRESULT, NOTES, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TESTCASEID, @TESTDATE, @TESTERID, @RESULT, @ACTUALRESULT, @NOTES, @VUSERLOGIN, GETDATE());

            COMMIT;
            SELECT 'true' AS success, 'Data Testing Result berhasil disimpan.' AS message;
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
            @ID           INT,
            @TESTCASEID   INT,
            @TESTDATE     DATE,
            @TESTERID     INT,
            @RESULT       VARCHAR(10),
            @ACTUALRESULT VARCHAR(MAX),
            @NOTES        VARCHAR(MAX);

        SELECT
            @ID           = ID,
            @TESTCASEID   = TESTCASEID,
            @TESTDATE     = TESTDATE,
            @TESTERID     = TESTERID,
            @RESULT       = RESULT,
            @ACTUALRESULT = ACTUALRESULT,
            @NOTES        = NOTES
        FROM OPENJSON(@VDATA)
        WITH (
            ID           INT,
            TESTCASEID   INT,
            TESTDATE     DATE,
            TESTERID     INT,
            RESULT       VARCHAR(10),
            ACTUALRESULT VARCHAR(MAX),
            NOTES        VARCHAR(MAX)
        );

        IF @RESULT NOT IN ('Pass', 'Fail')
        BEGIN
            SELECT 'false' AS success, 'Result harus Pass atau Fail.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            UPDATE T_TESTING_RESULT SET
                TESTCASEID    = @TESTCASEID,
                TESTDATE      = @TESTDATE,
                TESTERID      = @TESTERID,
                RESULT        = @RESULT,
                ACTUALRESULT  = @ACTUALRESULT,
                NOTES         = @NOTES,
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
            SELECT 'true' AS success, 'Data Testing Result berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_TESTING_RESULT WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_TESTING_RESULT WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Testing Result berhasil dihapus.' AS message;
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
