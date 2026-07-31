<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mwork_log
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_task':     return self::read_task($params);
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
                WL.ID,
                WL.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                WL.WORKDATE,
                WL.HOURS,
                WL.DESCRIPTION,
                WL.SYSCREATEUSER    AS CREATEUSER,
                WL.SYSCREATEDATE    AS CREATEDATE,
                WL.SYSUPDATEUSER    AS UPDATEUSER,
                WL.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_WORK_LOG WL
            LEFT JOIN T_TASK             TK ON TK.ID = WL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            WHERE E.NIK = ?
            AND 1=1
        ";

        $bindings = [$param['VUSERLOGIN']];
        $columnMap = [
            'TASKNO'       => 'TK.TASKNO',
            'TASKNAME'     => 'TK.TASKNAME',
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'DESCRIPTION'  => 'WL.DESCRIPTION',
            'WORKDATE'     => 'WL.WORKDATE',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY WL.ID DESC";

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
                WL.ID,
                WL.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                WL.WORKDATE,
                WL.HOURS,
                WL.DESCRIPTION
            FROM T_WORK_LOG WL
            LEFT JOIN T_TASK             TK ON TK.ID = WL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            WHERE WL.ID = ? AND E.NIK = ?
        ", [$ID, $param['VUSERLOGIN']]);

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
                'WORKDATE'       => $row->WORKDATE,
                'HOURS'          => $row->HOURS,
                'DESCRIPTION'    => $row->DESCRIPTION,
            ],
        ]);
    }

    public static function read_task($param)
    {
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $result = DB::select("
            SELECT
                TK.ID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TK.PROGRESS         AS CURRENT_PROGRESS
            FROM T_TASK TK
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            WHERE E.NIK = ?
            ORDER BY TK.TASKNO
        ", [$VUSERLOGIN]);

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
            @TASKID      INT,
            @WORKDATE    DATE,
            @HOURS       DECIMAL(5,2),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @TASKID      = TASKID,
            @WORKDATE    = WORKDATE,
            @HOURS       = HOURS,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID      INT,
            WORKDATE    DATE,
            HOURS       DECIMAL(5,2),
            DESCRIPTION VARCHAR(MAX)
        );

        IF NOT EXISTS (
            SELECT 1 FROM T_TASK TK
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE E ON E.ID = TA.EMPLOYEEID
            WHERE TK.ID = @TASKID AND E.NIK = @VUSERLOGIN
        )
        BEGIN
            SELECT 'false' AS success, 'Task tidak ditemukan atau bukan milik Anda.' AS message;
            RETURN;
        END

        IF @HOURS IS NULL OR @HOURS <= 0
        BEGIN
            SELECT 'false' AS success, 'Hours wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_WORK_LOG
                (TASKID, WORKDATE, HOURS, DESCRIPTION, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TASKID, @WORKDATE, @HOURS, @DESCRIPTION, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Work Log berhasil disimpan.' AS message;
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
            @TASKID      INT,
            @WORKDATE    DATE,
            @HOURS       DECIMAL(5,2),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @ID          = ID,
            @TASKID      = TASKID,
            @WORKDATE    = WORKDATE,
            @HOURS       = HOURS,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            ID          INT,
            TASKID      INT,
            WORKDATE    DATE,
            HOURS       DECIMAL(5,2),
            DESCRIPTION VARCHAR(MAX)
        );

        IF NOT EXISTS (
            SELECT 1 FROM T_WORK_LOG WL
            LEFT JOIN T_TASK TK ON TK.ID = WL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE E ON E.ID = TA.EMPLOYEEID
            WHERE WL.ID = @ID AND E.NIK = @VUSERLOGIN
        )
        BEGIN
            SELECT 'false' AS success, 'Data tidak ditemukan atau bukan milik Anda.' AS message;
            RETURN;
        END

        IF @HOURS IS NULL OR @HOURS <= 0
        BEGIN
            SELECT 'false' AS success, 'Hours wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_WORK_LOG SET
                TASKID        = @TASKID,
                WORKDATE      = @WORKDATE,
                HOURS         = @HOURS,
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
            SELECT 'true' AS success, 'Work Log berhasil diupdate.' AS message;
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

        IF NOT EXISTS (
            SELECT 1 FROM T_WORK_LOG WL
            LEFT JOIN T_TASK TK ON TK.ID = WL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE E ON E.ID = TA.EMPLOYEEID
            WHERE WL.ID = @ID AND E.NIK = @VUSERLOGIN
        )
        BEGIN
            SELECT 'false' AS success, 'Data tidak ditemukan atau bukan milik Anda.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            DELETE FROM T_WORK_LOG WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Work Log berhasil dihapus.' AS message;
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
