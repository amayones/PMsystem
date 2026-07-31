<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtest_case
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_task':
                return self::read_task($params);
            case 'read_priority':
                return self::read_priority($params);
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
                TC.ID,
                TC.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TC.TESTNO,
                TC.TESTNAME,
                TC.DESCRIPTION,
                TC.PRECONDITION,
                TC.STEPS,
                TC.EXPECTEDRESULT,
                TC.PRIORITYID,
                PR.NAMA_PRIORITY,
                TC.STATUSID,
                ST.NAMA_STATUS,
                TC.REMARK,
                TC.SYSCREATEUSER  AS CREATEUSER,
                TC.SYSCREATEDATE  AS CREATEDATE,
                TC.SYSUPDATEUSER  AS UPDATEUSER,
                TC.SYSUPDATEDATE  AS UPDATEDATE
            FROM T_TEST_CASE TC
            LEFT JOIN T_TASK             TK ON TK.ID = TC.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TC.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TC.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'TESTNO'        => 'TC.TESTNO',
            'TESTNAME'      => 'TC.TESTNAME',
            'TASKNO'        => 'TK.TASKNO',
            'NAMA_PROJECT'  => 'P.NAMA_PROJECT',
            'NAMA_MILESTONE'=> 'M.NAMA_MILESTONE',
            'ACTIVITY'      => 'PS.ACTIVITY',
            'NAMA_PRIORITY' => 'PR.NAMA_PRIORITY',
            'NAMA_STATUS'   => 'ST.NAMA_STATUS',
            'DESCRIPTION'   => 'TC.DESCRIPTION',
            'EXPECTEDRESULT'=> 'TC.EXPECTEDRESULT',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY TC.ID DESC";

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
                TC.ID,
                TC.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TC.TESTNO,
                TC.TESTNAME,
                TC.DESCRIPTION,
                TC.PRECONDITION,
                TC.STEPS,
                TC.EXPECTEDRESULT,
                TC.PRIORITYID,
                PR.NAMA_PRIORITY,
                TC.STATUSID,
                ST.NAMA_STATUS,
                TC.REMARK
            FROM T_TEST_CASE TC
            LEFT JOIN T_TASK             TK ON TK.ID = TC.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TC.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TC.STATUSID
            WHERE TC.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'             => $row->ID,
                'TASKID'         => $row->TASKID,
                'TASKNO'         => $row->TASKNO,
                'NAMA_PROJECT'   => $row->NAMA_PROJECT,
                'NAMA_MILESTONE' => $row->NAMA_MILESTONE,
                'ACTIVITY'       => $row->ACTIVITY,
                'TASKNAME'       => $row->TASKNAME,
                'TESTNO'         => $row->TESTNO,
                'TESTNAME'       => $row->TESTNAME,
                'DESCRIPTION'    => $row->DESCRIPTION,
                'PRECONDITION'   => $row->PRECONDITION,
                'STEPS'          => $row->STEPS,
                'EXPECTEDRESULT' => $row->EXPECTEDRESULT,
                'PRIORITYID'     => $row->PRIORITYID,
                'NAMA_PRIORITY'  => $row->NAMA_PRIORITY,
                'STATUSID'       => $row->STATUSID,
                'NAMA_STATUS'    => $row->NAMA_STATUS,
                'REMARK'         => $row->REMARK,
            ],
        ]);
    }

    public static function read_task($param)
    {
        $result = DB::select("
            SELECT
                TK.ID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                ST.NAMA_STATUS
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            ORDER BY TK.TASKNO
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_priority($param)
    {
        $result = DB::select("SELECT ID, NAMA_PRIORITY FROM M_PRIORITY WHERE ISACTIVE = 'YES' ORDER BY NAMA_PRIORITY");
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
            @TASKID         INT,
            @TESTNO         VARCHAR(50),
            @TESTNAME       VARCHAR(200),
            @DESCRIPTION    VARCHAR(MAX),
            @PRECONDITION   VARCHAR(MAX),
            @STEPS          VARCHAR(MAX),
            @EXPECTEDRESULT VARCHAR(MAX),
            @PRIORITYID     INT,
            @STATUSID       INT,
            @REMARK         VARCHAR(MAX);

        SELECT
            @TASKID         = TASKID,
            @TESTNAME       = TESTNAME,
            @DESCRIPTION    = DESCRIPTION,
            @PRECONDITION   = PRECONDITION,
            @STEPS          = STEPS,
            @EXPECTEDRESULT = EXPECTEDRESULT,
            @PRIORITYID     = PRIORITYID,
            @STATUSID       = STATUSID,
            @REMARK         = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID         INT,
            TESTNAME       VARCHAR(200),
            DESCRIPTION    VARCHAR(MAX),
            PRECONDITION   VARCHAR(MAX),
            STEPS          VARCHAR(MAX),
            EXPECTEDRESULT VARCHAR(MAX),
            PRIORITYID     INT,
            STATUSID       INT,
            REMARK         VARCHAR(MAX)
        );

        SELECT @TESTNO = 'TC-' + RIGHT('0000' + CAST(ISNULL(MAX(CAST(SUBSTRING(TESTNO,4,4) AS INT)),0) + 1 AS VARCHAR), 4)
        FROM T_TEST_CASE WHERE TESTNO LIKE 'TC-%';

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO T_TEST_CASE
                (TASKID, TESTNO, TESTNAME, DESCRIPTION, PRECONDITION, STEPS, EXPECTEDRESULT,
                 PRIORITYID, STATUSID, REMARK, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TASKID, @TESTNO, @TESTNAME, @DESCRIPTION, @PRECONDITION, @STEPS, @EXPECTEDRESULT,
                 @PRIORITYID, @STATUSID, @REMARK, @VUSERLOGIN, GETDATE());

            COMMIT;
            SELECT 'true' AS success, 'Data Test Case berhasil disimpan.' AS message;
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
            @ID             INT,
            @TASKID         INT,
            @TESTNAME       VARCHAR(200),
            @DESCRIPTION    VARCHAR(MAX),
            @PRECONDITION   VARCHAR(MAX),
            @STEPS          VARCHAR(MAX),
            @EXPECTEDRESULT VARCHAR(MAX),
            @PRIORITYID     INT,
            @STATUSID       INT,
            @REMARK         VARCHAR(MAX);

        SELECT
            @ID             = ID,
            @TASKID         = TASKID,
            @TESTNAME       = TESTNAME,
            @DESCRIPTION    = DESCRIPTION,
            @PRECONDITION   = PRECONDITION,
            @STEPS          = STEPS,
            @EXPECTEDRESULT = EXPECTEDRESULT,
            @PRIORITYID     = PRIORITYID,
            @STATUSID       = STATUSID,
            @REMARK         = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID             INT,
            TASKID         INT,
            TESTNAME       VARCHAR(200),
            DESCRIPTION    VARCHAR(MAX),
            PRECONDITION   VARCHAR(MAX),
            STEPS          VARCHAR(MAX),
            EXPECTEDRESULT VARCHAR(MAX),
            PRIORITYID     INT,
            STATUSID       INT,
            REMARK         VARCHAR(MAX)
        );

        BEGIN TRY
            BEGIN TRAN;

            UPDATE T_TEST_CASE SET
                TASKID         = @TASKID,
                TESTNAME       = @TESTNAME,
                DESCRIPTION    = @DESCRIPTION,
                PRECONDITION   = @PRECONDITION,
                STEPS          = @STEPS,
                EXPECTEDRESULT = @EXPECTEDRESULT,
                PRIORITYID     = @PRIORITYID,
                STATUSID       = @STATUSID,
                REMARK         = @REMARK,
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
            SELECT 'true' AS success, 'Data Test Case berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_TEST_CASE WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_TESTING_RESULT WHERE TESTCASEID = @ID;
            DELETE FROM T_TEST_CASE      WHERE ID         = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Test Case berhasil dihapus.' AS message;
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
