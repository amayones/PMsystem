<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtask_assignment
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
                TA.ID,
                TA.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TK.PROGRESS,
                ST.NAMA_STATUS,
                TA.EMPLOYEEID,
                E.NIK,
                E.NAMA_EMPLOYEE,
                TA.ROLE,
                TA.SYSCREATEUSER    AS CREATEUSER,
                TA.SYSCREATEDATE    AS CREATEDATE,
                TA.SYSUPDATEUSER    AS UPDATEUSER,
                TA.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_TASK_ASSIGNMENT TA
            LEFT JOIN T_TASK             TK ON TK.ID = TA.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = TA.EMPLOYEEID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'TASKNO'        => 'TK.TASKNO',
            'TASKNAME'      => 'TK.TASKNAME',
            'NAMA_EMPLOYEE' => 'E.NAMA_EMPLOYEE',
            'ROLE'          => 'TA.ROLE',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY TA.ID DESC";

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
                TA.ID,
                TA.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TA.EMPLOYEEID,
                E.NIK,
                E.NAMA_EMPLOYEE,
                TA.ROLE
            FROM T_TASK_ASSIGNMENT TA
            LEFT JOIN T_TASK             TK ON TK.ID = TA.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = TA.EMPLOYEEID
            WHERE TA.ID = ?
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
                'TASKNAME'       => $row->TASKNAME,
                'NAMA_PROJECT'   => $row->NAMA_PROJECT,
                'NAMA_MILESTONE' => $row->NAMA_MILESTONE,
                'ACTIVITY'       => $row->ACTIVITY,
                'EMPLOYEEID'     => $row->EMPLOYEEID,
                'NIK'            => $row->NIK,
                'NAMA_EMPLOYEE'  => $row->NAMA_EMPLOYEE,
                'ROLE'           => $row->ROLE,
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
                TK.PROGRESS         AS CURRENT_PROGRESS,
                ST.NAMA_STATUS      AS CURRENT_STATUS
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            ORDER BY TK.TASKNO
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_employee($param)
    {
        $result = DB::select("
            SELECT ID, NIK, NAMA_EMPLOYEE, JABATAN
            FROM M_EMPLOYEE
            WHERE ISACTIVE = 'YES'
            ORDER BY NAMA_EMPLOYEE
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @TASKID     INT,
            @EMPLOYEEID INT,
            @ROLE       VARCHAR(100);

        SELECT
            @TASKID     = TASKID,
            @EMPLOYEEID = EMPLOYEEID,
            @ROLE       = ROLE
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID     INT,
            EMPLOYEEID INT,
            ROLE       VARCHAR(100)
        );

        IF EXISTS (
            SELECT 1 FROM T_TASK_ASSIGNMENT
            WHERE TASKID = @TASKID AND EMPLOYEEID = @EMPLOYEEID
        )
        BEGIN
            SELECT 'false' AS success, 'Employee sudah di-assign ke task ini.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_TASK_ASSIGNMENT (TASKID, EMPLOYEEID, ROLE, SYSCREATEUSER, SYSCREATEDATE)
            VALUES (@TASKID, @EMPLOYEEID, @ROLE, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Task Assignment berhasil disimpan.' AS message;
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
            @ID         INT,
            @TASKID     INT,
            @EMPLOYEEID INT,
            @ROLE       VARCHAR(100);

        SELECT
            @ID         = ID,
            @TASKID     = TASKID,
            @EMPLOYEEID = EMPLOYEEID,
            @ROLE       = ROLE
        FROM OPENJSON(@VDATA)
        WITH (
            ID         INT,
            TASKID     INT,
            EMPLOYEEID INT,
            ROLE       VARCHAR(100)
        );

        IF EXISTS (
            SELECT 1 FROM T_TASK_ASSIGNMENT
            WHERE TASKID = @TASKID AND EMPLOYEEID = @EMPLOYEEID AND ID <> @ID
        )
        BEGIN
            SELECT 'false' AS success, 'Employee sudah di-assign ke task ini.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_TASK_ASSIGNMENT SET
                TASKID        = @TASKID,
                EMPLOYEEID    = @EMPLOYEEID,
                ROLE          = @ROLE,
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
            SELECT 'true' AS success, 'Task Assignment berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_TASK_ASSIGNMENT WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_TASK_ASSIGNMENT WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Task Assignment berhasil dihapus.' AS message;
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
