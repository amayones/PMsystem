<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Missue_tracking
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_schedule':
                return self::read_schedule($params);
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
                IT.ID,
                IT.PROJECTSCHEDULEID,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                IT.ISSUENO,
                IT.ISSUEDATE,
                IT.TITLE,
                IT.DESCRIPTION,
                IT.PRIORITYID,
                PR.NAMA_PRIORITY,
                IT.SEVERITY,
                IT.STATUSID,
                ST.NAMA_STATUS,
                IT.TARGETDATE,
                IT.ACTUALDATE,
                IT.RESOLUTION,
                IT.REMARK,
                IT.SYSCREATEUSER AS CREATEUSER,
                IT.SYSCREATEDATE AS CREATEDATE,
                IT.SYSUPDATEUSER AS UPDATEUSER,
                IT.SYSUPDATEDATE AS UPDATEDATE
            FROM T_ISSUE_TRACKING IT
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = IT.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = IT.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = IT.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'ISSUENO'        => 'IT.ISSUENO',
            'TITLE'          => 'IT.TITLE',
            'NAMA_PROJECT'   => 'P.NAMA_PROJECT',
            'NAMA_MILESTONE' => 'M.NAMA_MILESTONE',
            'ACTIVITY'       => 'PS.ACTIVITY',
            'NAMA_PRIORITY'  => 'PR.NAMA_PRIORITY',
            'NAMA_STATUS'    => 'ST.NAMA_STATUS',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY IT.ID DESC";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $sql = "
            SELECT
                IT.ID,
                IT.PROJECTSCHEDULEID,
                PS.PROJECTID,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                IT.ISSUENO,
                IT.ISSUEDATE,
                IT.TITLE,
                IT.DESCRIPTION,
                IT.PRIORITYID,
                PR.NAMA_PRIORITY,
                IT.SEVERITY,
                IT.STATUSID,
                ST.NAMA_STATUS,
                IT.TARGETDATE,
                IT.ACTUALDATE,
                IT.RESOLUTION,
                IT.REMARK,
                IT.SYSCREATEUSER AS CREATEUSER,
                IT.SYSCREATEDATE AS CREATEDATE,
                IT.SYSUPDATEUSER AS UPDATEUSER,
                IT.SYSUPDATEDATE AS UPDATEDATE
            FROM T_ISSUE_TRACKING IT
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = IT.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = IT.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = IT.STATUSID
            WHERE IT.ID = :ID
        ";

        $result = DB::select($sql, ['ID' => $param['ID']]);

        if (!empty($result)) {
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
                    'ISSUENO'           => $row->ISSUENO,
                    'ISSUEDATE'         => $row->ISSUEDATE,
                    'TITLE'             => $row->TITLE,
                    'DESCRIPTION'       => $row->DESCRIPTION,
                    'PRIORITYID'        => $row->PRIORITYID,
                    'NAMA_PRIORITY'     => $row->NAMA_PRIORITY,
                    'SEVERITY'          => $row->SEVERITY,
                    'STATUSID'          => $row->STATUSID,
                    'NAMA_STATUS'       => $row->NAMA_STATUS,
                    'TARGETDATE'        => $row->TARGETDATE,
                    'ACTUALDATE'        => $row->ACTUALDATE,
                    'RESOLUTION'        => $row->RESOLUTION,
                    'REMARK'            => $row->REMARK,
                ],
            ]);
        }

        return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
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
                PS.PROGRESS AS CURRENT_PROGRESS
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT  P ON P.ID = PS.PROJECTID
            LEFT JOIN M_MILESTONE M ON M.ID = PS.MILESTONEID
            ORDER BY P.KODE, M.URUTAN, PS.PLANNEDSTARTDATE
        ");

        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_priority($param)
    {
        $result = DB::select("
            SELECT ID, NAMA_PRIORITY FROM M_PRIORITY WHERE ISACTIVE = 'YES' ORDER BY NAMA_PRIORITY
        ");

        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_status($param)
    {
        $result = DB::select("
            SELECT ID, NAMA_STATUS FROM M_STATUS WHERE ISACTIVE = 'YES' ORDER BY NAMA_STATUS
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
            @ISSUENO           VARCHAR(50),
            @ISSUEDATE         DATE,
            @TITLE             VARCHAR(200),
            @DESCRIPTION       VARCHAR(MAX),
            @PRIORITYID        INT,
            @SEVERITY          VARCHAR(20),
            @STATUSID          INT,
            @TARGETDATE        DATE,
            @ACTUALDATE        DATE,
            @RESOLUTION        VARCHAR(MAX),
            @REMARK            VARCHAR(MAX);

        SELECT
            @PROJECTSCHEDULEID = PROJECTSCHEDULEID,
            @ISSUENO           = ISSUENO,
            @ISSUEDATE         = ISSUEDATE,
            @TITLE             = TITLE,
            @DESCRIPTION       = DESCRIPTION,
            @PRIORITYID        = PRIORITYID,
            @SEVERITY          = SEVERITY,
            @STATUSID          = STATUSID,
            @TARGETDATE        = TARGETDATE,
            @ACTUALDATE        = ACTUALDATE,
            @RESOLUTION        = RESOLUTION,
            @REMARK            = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTSCHEDULEID INT,
            ISSUENO           VARCHAR(50),
            ISSUEDATE         DATE,
            TITLE             VARCHAR(200),
            DESCRIPTION       VARCHAR(MAX),
            PRIORITYID        INT,
            SEVERITY          VARCHAR(20),
            STATUSID          INT,
            TARGETDATE        DATE,
            ACTUALDATE        DATE,
            RESOLUTION        VARCHAR(MAX),
            REMARK            VARCHAR(MAX)
        );

        IF EXISTS (SELECT 1 FROM T_ISSUE_TRACKING WHERE ISSUENO = @ISSUENO)
        BEGIN SELECT 'false' AS success, 'Issue Number sudah digunakan.' AS message; RETURN; END

        IF @ACTUALDATE IS NOT NULL AND @ACTUALDATE < @ISSUEDATE
        BEGIN SELECT 'false' AS success, 'Actual Date tidak boleh lebih kecil dari Issue Date.' AS message; RETURN; END

        BEGIN TRY
            BEGIN TRAN;
            DECLARE @NEWID INT;
            INSERT INTO T_ISSUE_TRACKING
                (PROJECTSCHEDULEID, ISSUENO, ISSUEDATE, TITLE, DESCRIPTION, PRIORITYID, SEVERITY, STATUSID, TARGETDATE, ACTUALDATE, RESOLUTION, REMARK, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTSCHEDULEID, @ISSUENO, @ISSUEDATE, @TITLE, @DESCRIPTION, @PRIORITYID, @SEVERITY, @STATUSID, @TARGETDATE, @ACTUALDATE, @RESOLUTION, @REMARK, @VUSERLOGIN, GETDATE());
            SET @NEWID = SCOPE_IDENTITY();
            INSERT INTO T_ISSUE_TRACKING_LOG (ISSUETRACKINGID, STATUSID, LOGDATE, NOTES, SYSCREATEUSER, SYSCREATEDATE)
            VALUES (@NEWID, @STATUSID, GETDATE(), 'Issue created', @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Data Issue berhasil disimpan.' AS message;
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
            @ISSUENO           VARCHAR(50),
            @ISSUEDATE         DATE,
            @TITLE             VARCHAR(200),
            @DESCRIPTION       VARCHAR(MAX),
            @PRIORITYID        INT,
            @SEVERITY          VARCHAR(20),
            @STATUSID          INT,
            @TARGETDATE        DATE,
            @ACTUALDATE        DATE,
            @RESOLUTION        VARCHAR(MAX),
            @REMARK            VARCHAR(MAX);

        SELECT
            @ID                = ID,
            @PROJECTSCHEDULEID = PROJECTSCHEDULEID,
            @ISSUENO           = ISSUENO,
            @ISSUEDATE         = ISSUEDATE,
            @TITLE             = TITLE,
            @DESCRIPTION       = DESCRIPTION,
            @PRIORITYID        = PRIORITYID,
            @SEVERITY          = SEVERITY,
            @STATUSID          = STATUSID,
            @TARGETDATE        = TARGETDATE,
            @ACTUALDATE        = ACTUALDATE,
            @RESOLUTION        = RESOLUTION,
            @REMARK            = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID                INT,
            PROJECTSCHEDULEID INT,
            ISSUENO           VARCHAR(50),
            ISSUEDATE         DATE,
            TITLE             VARCHAR(200),
            DESCRIPTION       VARCHAR(MAX),
            PRIORITYID        INT,
            SEVERITY          VARCHAR(20),
            STATUSID          INT,
            TARGETDATE        DATE,
            ACTUALDATE        DATE,
            RESOLUTION        VARCHAR(MAX),
            REMARK            VARCHAR(MAX)
        );

        IF EXISTS (SELECT 1 FROM T_ISSUE_TRACKING WHERE ISSUENO = @ISSUENO AND ID <> @ID)
        BEGIN SELECT 'false' AS success, 'Issue Number sudah digunakan.' AS message; RETURN; END

        IF @ACTUALDATE IS NOT NULL AND @ACTUALDATE < @ISSUEDATE
        BEGIN SELECT 'false' AS success, 'Actual Date tidak boleh lebih kecil dari Issue Date.' AS message; RETURN; END

        DECLARE @OLD_STATUSID INT;
        SELECT @OLD_STATUSID = STATUSID FROM T_ISSUE_TRACKING WHERE ID = @ID;

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_ISSUE_TRACKING SET
                PROJECTSCHEDULEID = @PROJECTSCHEDULEID,
                ISSUENO           = @ISSUENO,
                ISSUEDATE         = @ISSUEDATE,
                TITLE             = @TITLE,
                DESCRIPTION       = @DESCRIPTION,
                PRIORITYID        = @PRIORITYID,
                SEVERITY          = @SEVERITY,
                STATUSID          = @STATUSID,
                TARGETDATE        = @TARGETDATE,
                ACTUALDATE        = @ACTUALDATE,
                RESOLUTION        = @RESOLUTION,
                REMARK            = @REMARK,
                SYSUPDATEUSER     = @VUSERLOGIN,
                SYSUPDATEDATE     = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0 BEGIN ROLLBACK; SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message; RETURN; END

            IF @OLD_STATUSID <> @STATUSID
            BEGIN
                INSERT INTO T_ISSUE_TRACKING_LOG (ISSUETRACKINGID, STATUSID, LOGDATE, NOTES, SYSCREATEUSER, SYSCREATEDATE)
                VALUES (@ID, @STATUSID, GETDATE(), 'Status changed', @VUSERLOGIN, GETDATE());
            END

            COMMIT;
            SELECT 'true' AS success, 'Data Issue berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_ISSUE_TRACKING WHERE ID = @ID)
            BEGIN SELECT 'false' AS success, 'Data tidak ditemukan.' AS message; RETURN; END
            DELETE FROM T_ISSUE_TRACKING_LOG WHERE ISSUETRACKINGID = @ID;
            DELETE FROM T_ISSUE_TRACKING WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Issue berhasil dihapus.' AS message;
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
