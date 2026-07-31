<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mupdate_progress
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
            case 'read_status':
                return self::read_status($params);
            case 'proses_update':
                return self::proses_update($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                TL.ID,
                TL.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TL.STATUSID,
                ST.NAMA_STATUS,
                TL.PROGRESS,
                TL.LOGDATE,
                TL.NOTES,
                TL.SYSCREATEUSER    AS CREATEUSER,
                TL.SYSCREATEDATE    AS CREATEDATE
            FROM T_TASK_LOG TL
            LEFT JOIN T_TASK             TK ON TK.ID = TL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TL.STATUSID
            WHERE E.NIK = ?
            AND 1=1
        ";

        $bindings = [$param['VUSERLOGIN']];
        $columnMap = [
            'TASKNO'      => 'TK.TASKNO',
            'TASKNAME'    => 'TK.TASKNAME',
            'NAMA_STATUS' => 'ST.NAMA_STATUS',
            'NOTES'       => 'TL.NOTES',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY TL.ID DESC";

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
                TL.ID,
                TL.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                TL.STATUSID,
                ST.NAMA_STATUS,
                TL.PROGRESS,
                TL.LOGDATE,
                TL.NOTES
            FROM T_TASK_LOG TL
            LEFT JOIN T_TASK             TK ON TK.ID = TL.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TL.STATUSID
            WHERE TL.ID = ? AND E.NIK = ?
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
                'STATUSID'       => $row->STATUSID,
                'NAMA_STATUS'    => $row->NAMA_STATUS,
                'PROGRESS'       => $row->PROGRESS,
                'LOGDATE'        => $row->LOGDATE,
                'NOTES'          => $row->NOTES,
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
                TK.PROGRESS         AS CURRENT_PROGRESS,
                ST.NAMA_STATUS      AS CURRENT_STATUS
            FROM T_TASK TK
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE        E  ON E.ID = TA.EMPLOYEEID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            WHERE E.NIK = ?
            ORDER BY TK.TASKNO
        ", [$VUSERLOGIN]);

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

    public static function proses_update($param)
    {
        $vdata      = $param['vdata'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @TASKID   INT,
            @STATUSID INT,
            @PROGRESS INT,
            @LOGDATE  DATE,
            @NOTES    VARCHAR(MAX);

        SELECT
            @TASKID   = TASKID,
            @STATUSID = STATUSID,
            @PROGRESS = PROGRESS,
            @LOGDATE  = LOGDATE,
            @NOTES    = NOTES
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID   INT,
            STATUSID INT,
            PROGRESS INT,
            LOGDATE  DATE,
            NOTES    VARCHAR(MAX)
        );

        IF @PROGRESS IS NULL SET @PROGRESS = 0;

        IF @PROGRESS < 0 OR @PROGRESS > 100
        BEGIN
            SELECT 'false' AS success, 'Progress harus di antara 0 - 100.' AS message;
            RETURN;
        END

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

        DECLARE @DONE_ID INT;
        SELECT @DONE_ID = ID FROM M_STATUS WHERE UPPER(NAMA_STATUS) = 'DONE' AND ISACTIVE = 'YES';

        IF @STATUSID = @DONE_ID AND @PROGRESS <> 100
        BEGIN
            SELECT 'false' AS success, 'Progress wajib 100 jika Status adalah Done.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO T_TASK_LOG
                (TASKID, STATUSID, PROGRESS, LOGDATE, NOTES, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TASKID, @STATUSID, @PROGRESS, ISNULL(@LOGDATE, GETDATE()), @NOTES, @VUSERLOGIN, GETDATE());

            UPDATE T_TASK SET
                STATUSID      = @STATUSID,
                PROGRESS      = @PROGRESS,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @TASKID;

            COMMIT;
            SELECT 'true' AS success, 'Progress Task berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'userlogin' => $VUSERLOGIN,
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
