<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mattachment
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
                AT.ID,
                AT.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                AT.FILENAME,
                AT.FILEPATH,
                AT.DESCRIPTION,
                AT.SYSCREATEUSER    AS CREATEUSER,
                AT.SYSCREATEDATE    AS CREATEDATE,
                AT.SYSUPDATEUSER    AS UPDATEUSER,
                AT.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_ATTACHMENT AT
            LEFT JOIN T_TASK             TK ON TK.ID = AT.TASKID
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
            'TASKNO'   => 'TK.TASKNO',
            'TASKNAME' => 'TK.TASKNAME',
            'FILENAME' => 'AT.FILENAME',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY AT.ID DESC";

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
                AT.ID,
                AT.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                AT.FILENAME,
                AT.FILEPATH,
                AT.DESCRIPTION
            FROM T_ATTACHMENT AT
            LEFT JOIN T_TASK             TK ON TK.ID = AT.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            WHERE AT.ID = ?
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
                'FILENAME'       => $row->FILENAME,
                'FILEPATH'       => $row->FILEPATH,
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
            @FILENAME    VARCHAR(255),
            @FILEPATH    VARCHAR(500),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @TASKID      = TASKID,
            @FILENAME    = FILENAME,
            @FILEPATH    = FILEPATH,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID      INT,
            FILENAME    VARCHAR(255),
            FILEPATH    VARCHAR(500),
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

        IF @FILENAME IS NULL OR LEN(LTRIM(RTRIM(@FILENAME))) = 0
        BEGIN
            SELECT 'false' AS success, 'File Name wajib diisi.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_ATTACHMENT
                (TASKID, FILENAME, FILEPATH, DESCRIPTION, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TASKID, @FILENAME, ISNULL(@FILEPATH,''), @DESCRIPTION, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Attachment berhasil disimpan.' AS message;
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
            @FILENAME    VARCHAR(255),
            @FILEPATH    VARCHAR(500),
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @ID          = ID,
            @TASKID      = TASKID,
            @FILENAME    = FILENAME,
            @FILEPATH    = FILEPATH,
            @DESCRIPTION = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            ID          INT,
            TASKID      INT,
            FILENAME    VARCHAR(255),
            FILEPATH    VARCHAR(500),
            DESCRIPTION VARCHAR(MAX)
        );

        IF NOT EXISTS (
            SELECT 1 FROM T_ATTACHMENT AT
            LEFT JOIN T_TASK TK ON TK.ID = AT.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE E ON E.ID = TA.EMPLOYEEID
            WHERE AT.ID = @ID AND E.NIK = @VUSERLOGIN
        )
        BEGIN
            SELECT 'false' AS success, 'Data tidak ditemukan atau bukan milik Anda.' AS message;
            RETURN;
        END

        IF @FILENAME IS NULL OR LEN(LTRIM(RTRIM(@FILENAME))) = 0
        BEGIN
            SELECT 'false' AS success, 'File Name wajib diisi.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_ATTACHMENT SET
                TASKID        = @TASKID,
                FILENAME      = @FILENAME,
                FILEPATH      = @FILEPATH,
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
            SELECT 'true' AS success, 'Attachment berhasil diupdate.' AS message;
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
            SELECT 1 FROM T_ATTACHMENT AT
            LEFT JOIN T_TASK TK ON TK.ID = AT.TASKID
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            INNER JOIN M_EMPLOYEE E ON E.ID = TA.EMPLOYEEID
            WHERE AT.ID = @ID AND E.NIK = @VUSERLOGIN
        )
        BEGIN
            SELECT 'false' AS success, 'Data tidak ditemukan atau bukan milik Anda.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            DELETE FROM T_ATTACHMENT WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Attachment berhasil dihapus.' AS message;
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
