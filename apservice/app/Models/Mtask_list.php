<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtask_list
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_schedule': return self::read_schedule($params);
            case 'read_priority': return self::read_priority($params);
            case 'read_status':   return self::read_status($params);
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
                TK.ID,
                TK.PROJECTSCHEDULEID,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNO,
                TK.TASKNAME,
                TK.DESCRIPTION,
                TK.PRIORITYID,
                PR.NAMA_PRIORITY,
                TK.STATUSID,
                ST.NAMA_STATUS,
                TK.STARTDATE,
                TK.DUEDATE,
                TK.PROGRESS,
                TK.REMARK,
                TK.SYSCREATEUSER    AS CREATEUSER,
                TK.SYSCREATEDATE    AS CREATEDATE,
                TK.SYSUPDATEUSER    AS UPDATEUSER,
                TK.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TK.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'TASKNO'        => 'TK.TASKNO',
            'TASKNAME'      => 'TK.TASKNAME',
            'NAMA_PROJECT'  => 'P.NAMA_PROJECT',
            'NAMA_MILESTONE'=> 'M.NAMA_MILESTONE',
            'ACTIVITY'      => 'PS.ACTIVITY',
            'NAMA_PRIORITY' => 'PR.NAMA_PRIORITY',
            'NAMA_STATUS'   => 'ST.NAMA_STATUS',
            'DESCRIPTION'   => 'TK.DESCRIPTION',
            'REMARK'        => 'TK.REMARK',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY TK.ID DESC";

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
                TK.ID,
                TK.PROJECTSCHEDULEID,
                PS.PROJECTID,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNO,
                TK.TASKNAME,
                TK.DESCRIPTION,
                TK.PRIORITYID,
                PR.NAMA_PRIORITY,
                TK.STATUSID,
                ST.NAMA_STATUS,
                TK.STARTDATE,
                TK.DUEDATE,
                TK.PROGRESS,
                TK.REMARK
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TK.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            WHERE TK.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'                => $row->ID,
                'PROJECTSCHEDULEID' => $row->PROJECTSCHEDULEID,
                'PROJECTID'         => $row->PROJECTID,
                'NAMA_PROJECT'      => $row->NAMA_PROJECT,
                'NAMA_MILESTONE'    => $row->NAMA_MILESTONE,
                'ACTIVITY'          => $row->ACTIVITY,
                'TASKNO'            => $row->TASKNO,
                'TASKNAME'          => $row->TASKNAME,
                'DESCRIPTION'       => $row->DESCRIPTION,
                'PRIORITYID'        => $row->PRIORITYID,
                'NAMA_PRIORITY'     => $row->NAMA_PRIORITY,
                'STATUSID'          => $row->STATUSID,
                'NAMA_STATUS'       => $row->NAMA_STATUS,
                'STARTDATE'         => $row->STARTDATE,
                'DUEDATE'           => $row->DUEDATE,
                'PROGRESS'          => $row->PROGRESS,
                'REMARK'            => $row->REMARK,
            ],
        ]);
    }

    public static function read_schedule($param)
    {
        $result = DB::select("
            SELECT
                PS.ID,
                PS.PROJECTID,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PROGRESS         AS CURRENT_PROGRESS
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P ON P.ID = PS.PROJECTID
            LEFT JOIN M_MILESTONE M ON M.ID = PS.MILESTONEID
            ORDER BY P.KODE, M.URUTAN, PS.PLANNEDSTARTDATE
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_priority($param)
    {
        $result = DB::select("
            SELECT ID, NAMA_PRIORITY
            FROM M_PRIORITY
            WHERE ISACTIVE = 'YES'
            ORDER BY NAMA_PRIORITY
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_status($param)
    {
        $result = DB::select("
            SELECT ID, NAMA_STATUS
            FROM M_STATUS
            WHERE ISACTIVE = 'YES'
            ORDER BY NAMA_STATUS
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
            @PROJECTSCHEDULEID INT,
            @TASKNO            VARCHAR(50),
            @TASKNAME          VARCHAR(200),
            @DESCRIPTION       VARCHAR(MAX),
            @PRIORITYID        INT,
            @STATUSID          INT,
            @STARTDATE         DATE,
            @DUEDATE           DATE,
            @PROGRESS          INT,
            @REMARK            VARCHAR(MAX);

        SELECT
            @PROJECTSCHEDULEID = PROJECTSCHEDULEID,
            @TASKNAME          = TASKNAME,
            @DESCRIPTION       = DESCRIPTION,
            @PRIORITYID        = PRIORITYID,
            @STATUSID          = STATUSID,
            @STARTDATE         = STARTDATE,
            @DUEDATE           = DUEDATE,
            @PROGRESS          = PROGRESS,
            @REMARK            = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTSCHEDULEID INT,
            TASKNAME          VARCHAR(200),
            DESCRIPTION       VARCHAR(MAX),
            PRIORITYID        INT,
            STATUSID          INT,
            STARTDATE         DATE,
            DUEDATE           DATE,
            PROGRESS          INT,
            REMARK            VARCHAR(MAX)
        );

        SELECT @TASKNO = 'TSK-' + RIGHT('0000' + CAST(ISNULL(MAX(CAST(SUBSTRING(TASKNO,5,4) AS INT)),0) + 1 AS VARCHAR), 4)
        FROM T_TASK WHERE TASKNO LIKE 'TSK-%';

        IF @PROGRESS IS NULL SET @PROGRESS = 0;

        IF @PROGRESS < 0 OR @PROGRESS > 100
        BEGIN
            SELECT 'false' AS success, 'Progress harus di antara 0 - 100.' AS message;
            RETURN;
        END

        IF @DUEDATE IS NOT NULL AND @STARTDATE IS NOT NULL AND @DUEDATE < @STARTDATE
        BEGIN
            SELECT 'false' AS success, 'Due Date tidak boleh lebih kecil dari Start Date.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            DECLARE @NEWID INT;

            INSERT INTO T_TASK
                (PROJECTSCHEDULEID, TASKNO, TASKNAME, DESCRIPTION,
                 PRIORITYID, STATUSID, STARTDATE, DUEDATE, PROGRESS, REMARK,
                 SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTSCHEDULEID, @TASKNO, @TASKNAME, @DESCRIPTION,
                 @PRIORITYID, @STATUSID, @STARTDATE, @DUEDATE, @PROGRESS, @REMARK,
                 @VUSERLOGIN, GETDATE());

            SET @NEWID = SCOPE_IDENTITY();

            INSERT INTO T_TASK_LOG
                (TASKID, STATUSID, PROGRESS, LOGDATE, NOTES, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@NEWID, @STATUSID, @PROGRESS, GETDATE(), 'Task created', @VUSERLOGIN, GETDATE());

            COMMIT;
            SELECT 'true' AS success, 'Data Task berhasil disimpan.' AS message;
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
            @ID                INT,
            @PROJECTSCHEDULEID INT,
            @TASKNAME          VARCHAR(200),
            @DESCRIPTION       VARCHAR(MAX),
            @PRIORITYID        INT,
            @STATUSID          INT,
            @STARTDATE         DATE,
            @DUEDATE           DATE,
            @PROGRESS          INT,
            @REMARK            VARCHAR(MAX);

        SELECT
            @ID                = ID,
            @PROJECTSCHEDULEID = PROJECTSCHEDULEID,
            @TASKNAME          = TASKNAME,
            @DESCRIPTION       = DESCRIPTION,
            @PRIORITYID        = PRIORITYID,
            @STATUSID          = STATUSID,
            @STARTDATE         = STARTDATE,
            @DUEDATE           = DUEDATE,
            @PROGRESS          = PROGRESS,
            @REMARK            = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID                INT,
            PROJECTSCHEDULEID INT,
            TASKNAME          VARCHAR(200),
            DESCRIPTION       VARCHAR(MAX),
            PRIORITYID        INT,
            STATUSID          INT,
            STARTDATE         DATE,
            DUEDATE           DATE,
            PROGRESS          INT,
            REMARK            VARCHAR(MAX)
        );

        IF @PROGRESS IS NULL SET @PROGRESS = 0;

        IF @PROGRESS < 0 OR @PROGRESS > 100
        BEGIN
            SELECT 'false' AS success, 'Progress harus di antara 0 - 100.' AS message;
            RETURN;
        END

        IF @DUEDATE IS NOT NULL AND @STARTDATE IS NOT NULL AND @DUEDATE < @STARTDATE
        BEGIN
            SELECT 'false' AS success, 'Due Date tidak boleh lebih kecil dari Start Date.' AS message;
            RETURN;
        END

        DECLARE @OLD_STATUSID INT, @OLD_PROGRESS INT;
        SELECT @OLD_STATUSID = STATUSID, @OLD_PROGRESS = PROGRESS FROM T_TASK WHERE ID = @ID;

        BEGIN TRY
            BEGIN TRAN;

            UPDATE T_TASK SET
                PROJECTSCHEDULEID = @PROJECTSCHEDULEID,
                TASKNAME          = @TASKNAME,
                DESCRIPTION       = @DESCRIPTION,
                PRIORITYID        = @PRIORITYID,
                STATUSID          = @STATUSID,
                STARTDATE         = @STARTDATE,
                DUEDATE           = @DUEDATE,
                PROGRESS          = @PROGRESS,
                REMARK            = @REMARK,
                SYSUPDATEUSER     = @VUSERLOGIN,
                SYSUPDATEDATE     = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            IF @OLD_STATUSID <> @STATUSID OR @OLD_PROGRESS <> @PROGRESS
            BEGIN
                INSERT INTO T_TASK_LOG
                    (TASKID, STATUSID, PROGRESS, LOGDATE, NOTES, SYSCREATEUSER, SYSCREATEDATE)
                VALUES
                    (@ID, @STATUSID, @PROGRESS, GETDATE(), 'Status/Progress changed', @VUSERLOGIN, GETDATE());
            END

            COMMIT;
            SELECT 'true' AS success, 'Data Task berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_TASK WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID IN (SELECT ID FROM T_BUG_REPORT WHERE TASKID = @ID);
            DELETE FROM T_BUG_REPORT       WHERE TASKID = @ID;
            DELETE FROM T_TESTING_RESULT   WHERE TESTCASEID IN (SELECT ID FROM T_TEST_CASE WHERE TASKID = @ID);
            DELETE FROM T_TEST_CASE        WHERE TASKID = @ID;
            DELETE FROM T_WORK_LOG         WHERE TASKID = @ID;
            DELETE FROM T_UPDATE_PROGRESS  WHERE TASKID = @ID;
            DELETE FROM T_ATTACHMENT       WHERE TASKID = @ID;
            DELETE FROM T_TASK_ASSIGNMENT  WHERE TASKID = @ID;
            DELETE FROM T_TASK             WHERE ID     = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Task berhasil dihapus.' AS message;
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
