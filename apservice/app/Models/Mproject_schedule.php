<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_schedule
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_project':
                return self::read_project($params);
            case 'read_milestone':
                return self::read_milestone($params);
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
                PS.ID,
                PS.PROJECTID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PS.MILESTONEID,
                M.KODE              AS KODE_MILESTONE,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.STATUSID,
                ST.NAMA_STATUS,
                PS.REMARK,
                PS.SYSCREATEUSER    AS CREATEUSER,
                PS.SYSCREATEDATE    AS CREATEDATE,
                PS.SYSUPDATEUSER    AS UPDATEUSER,
                PS.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST ON ST.ID = PS.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'KODE_PROJECT'   => 'P.KODE',
            'NAMA_PROJECT'   => 'P.NAMA_PROJECT',
            'KODE_MILESTONE' => 'M.KODE',
            'NAMA_MILESTONE' => 'M.NAMA_MILESTONE',
            'ACTIVITY'       => 'PS.ACTIVITY',
            'NAMA_STATUS'    => 'ST.NAMA_STATUS',
            'REMARK'         => 'PS.REMARK',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY PS.PROJECTID, M.URUTAN, PS.PLANNEDSTARTDATE, PS.ID";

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
                PS.ID,
                PS.PROJECTID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PS.MILESTONEID,
                M.KODE              AS KODE_MILESTONE,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.STATUSID,
                ST.NAMA_STATUS,
                PS.REMARK
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST ON ST.ID = PS.STATUSID
            WHERE PS.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'               => $row->ID,
                'PROJECTID'        => $row->PROJECTID,
                'KODE_PROJECT'     => $row->KODE_PROJECT,
                'NAMA_PROJECT'     => $row->NAMA_PROJECT,
                'MILESTONEID'      => $row->MILESTONEID,
                'KODE_MILESTONE'   => $row->KODE_MILESTONE,
                'NAMA_MILESTONE'   => $row->NAMA_MILESTONE,
                'ACTIVITY'         => $row->ACTIVITY,
                'PLANNEDSTARTDATE' => $row->PLANNEDSTARTDATE,
                'PLANNEDENDDATE'   => $row->PLANNEDENDDATE,
                'ACTUALSTARTDATE'  => ($row->ACTUALSTARTDATE === '1900-01-01' ? null : $row->ACTUALSTARTDATE),
                'ACTUALENDDATE'    => ($row->ACTUALENDDATE === '1900-01-01' ? null : $row->ACTUALENDDATE),
                'STATUSID'         => $row->STATUSID,
                'NAMA_STATUS'      => $row->NAMA_STATUS,
                'REMARK'           => $row->REMARK,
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

    public static function read_milestone($param)
    {
        $result = DB::select("
            SELECT ID, KODE, NAMA_MILESTONE, URUTAN
            FROM M_MILESTONE
            WHERE ISACTIVE = 'YES'
            ORDER BY URUTAN
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_status($param)
    {
        $result = DB::select("
            SELECT ID, KODE, NAMA_STATUS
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
            @PROJECTID        INT,
            @MILESTONEID      INT,
            @ACTIVITY         VARCHAR(200),
            @PLANNEDSTARTDATE DATE,
            @PLANNEDENDDATE   DATE,
            @ACTUALSTARTDATE  DATE,
            @ACTUALENDDATE    DATE,
            @STATUSID         INT,
            @REMARK           VARCHAR(MAX);

        SELECT
            @PROJECTID        = PROJECTID,
            @MILESTONEID      = MILESTONEID,
            @ACTIVITY         = ACTIVITY,
            @PLANNEDSTARTDATE = PLANNEDSTARTDATE,
            @PLANNEDENDDATE   = PLANNEDENDDATE,
            @ACTUALSTARTDATE  = ACTUALSTARTDATE,
            @ACTUALENDDATE    = ACTUALENDDATE,
            @STATUSID         = STATUSID,
            @REMARK           = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTID        INT,
            MILESTONEID      INT,
            ACTIVITY         VARCHAR(200),
            PLANNEDSTARTDATE DATE,
            PLANNEDENDDATE   DATE,
            ACTUALSTARTDATE  DATE,
            ACTUALENDDATE    DATE,
            STATUSID         INT,
            REMARK           VARCHAR(MAX)
        );

        IF @ACTUALSTARTDATE = '1900-01-01' SET @ACTUALSTARTDATE = NULL;
        IF @ACTUALENDDATE   = '1900-01-01' SET @ACTUALENDDATE   = NULL;

        IF EXISTS (
            SELECT 1 FROM T_PROJECT_SCHEDULE
            WHERE PROJECTID = @PROJECTID AND MILESTONEID = @MILESTONEID AND ACTIVITY = @ACTIVITY
        )
        BEGIN
            SELECT 'false' AS success, 'Activity yang sama sudah ada pada Project dan Milestone ini.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_PROJECT_SCHEDULE
                (PROJECTID, MILESTONEID, ACTIVITY, PLANNEDSTARTDATE, PLANNEDENDDATE,
                 ACTUALSTARTDATE, ACTUALENDDATE, STATUSID, REMARK, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTID, @MILESTONEID, @ACTIVITY, @PLANNEDSTARTDATE, @PLANNEDENDDATE,
                 @ACTUALSTARTDATE, @ACTUALENDDATE, @STATUSID, @REMARK, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Data Schedule berhasil disimpan.' AS message;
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
            @ID               INT,
            @PROJECTID        INT,
            @MILESTONEID      INT,
            @ACTIVITY         VARCHAR(200),
            @PLANNEDSTARTDATE DATE,
            @PLANNEDENDDATE   DATE,
            @ACTUALSTARTDATE  DATE,
            @ACTUALENDDATE    DATE,
            @STATUSID         INT,
            @REMARK           VARCHAR(MAX);

        SELECT
            @ID               = ID,
            @PROJECTID        = PROJECTID,
            @MILESTONEID      = MILESTONEID,
            @ACTIVITY         = ACTIVITY,
            @PLANNEDSTARTDATE = PLANNEDSTARTDATE,
            @PLANNEDENDDATE   = PLANNEDENDDATE,
            @ACTUALSTARTDATE  = ACTUALSTARTDATE,
            @ACTUALENDDATE    = ACTUALENDDATE,
            @STATUSID         = STATUSID,
            @REMARK           = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID               INT,
            PROJECTID        INT,
            MILESTONEID      INT,
            ACTIVITY         VARCHAR(200),
            PLANNEDSTARTDATE DATE,
            PLANNEDENDDATE   DATE,
            ACTUALSTARTDATE  DATE,
            ACTUALENDDATE    DATE,
            STATUSID         INT,
            REMARK           VARCHAR(MAX)
        );

        IF @ACTUALSTARTDATE = '1900-01-01' SET @ACTUALSTARTDATE = NULL;
        IF @ACTUALENDDATE   = '1900-01-01' SET @ACTUALENDDATE   = NULL;

        IF EXISTS (
            SELECT 1 FROM T_PROJECT_SCHEDULE
            WHERE PROJECTID = @PROJECTID AND MILESTONEID = @MILESTONEID AND ACTIVITY = @ACTIVITY AND ID <> @ID
        )
        BEGIN
            SELECT 'false' AS success, 'Activity yang sama sudah ada pada Project dan Milestone ini.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_PROJECT_SCHEDULE SET
                PROJECTID        = @PROJECTID,
                MILESTONEID      = @MILESTONEID,
                ACTIVITY         = @ACTIVITY,
                PLANNEDSTARTDATE = @PLANNEDSTARTDATE,
                PLANNEDENDDATE   = @PLANNEDENDDATE,
                ACTUALSTARTDATE  = @ACTUALSTARTDATE,
                ACTUALENDDATE    = @ACTUALENDDATE,
                STATUSID         = @STATUSID,
                REMARK           = @REMARK,
                SYSUPDATEUSER    = @VUSERLOGIN,
                SYSUPDATEDATE    = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Data Schedule berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_PROJECT_SCHEDULE WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID IN (SELECT ID FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID));
            DELETE FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_TESTING_RESULT WHERE TESTCASEID IN (SELECT ID FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID));
            DELETE FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_WORK_LOG WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_TASK_LOG WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_ATTACHMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_TASK_ASSIGNMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_TASK WHERE PROJECTSCHEDULEID = @ID;

            DELETE FROM T_ISSUE_TRACKING_LOG WHERE ISSUETRACKINGID IN (SELECT ID FROM T_ISSUE_TRACKING WHERE PROJECTSCHEDULEID = @ID);
            DELETE FROM T_ISSUE_TRACKING WHERE PROJECTSCHEDULEID = @ID;
            DELETE FROM T_PROJECT_PROGRESS WHERE PROJECTSCHEDULEID = @ID;
            DELETE FROM T_PROJECT_SCHEDULE WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Schedule berhasil dihapus.' AS message;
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
