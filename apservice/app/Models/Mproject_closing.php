<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_closing
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_project':  return self::read_project($params);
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
                PC.ID,
                PC.PROJECTID,
                P.KODE       AS KODE_PROJECT,
                P.NAMA_PROJECT,
                C.NAMA_CLIENT,
                PC.CLOSINGDATE,
                PC.STATUSID,
                ST.NAMA_STATUS,
                PC.CLOSINGSUMMARY,
                PC.LESSONLEARNED,
                PC.FINALREMARK,
                PC.CLOSEDBY,
                PC.SYSCREATEUSER AS CREATEUSER,
                PC.SYSCREATEDATE AS CREATEDATE,
                PC.SYSUPDATEUSER AS UPDATEUSER,
                PC.SYSUPDATEDATE AS UPDATEDATE
            FROM T_PROJECT_CLOSING PC
            LEFT JOIN M_PROJECT P  ON P.ID   = PC.PROJECTID
            LEFT JOIN M_CLIENT  C  ON C.KODE = P.KODE_CLIENT
            LEFT JOIN M_STATUS  ST ON ST.ID  = PC.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'NAMA_PROJECT'   => 'P.NAMA_PROJECT',
            'NAMA_STATUS'    => 'ST.NAMA_STATUS',
            'CLOSINGSUMMARY' => 'PC.CLOSINGSUMMARY',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY PC.ID DESC";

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
                PC.ID,
                PC.PROJECTID,
                P.KODE       AS KODE_PROJECT,
                P.NAMA_PROJECT,
                C.NAMA_CLIENT,
                PC.CLOSINGDATE,
                PC.STATUSID,
                ST.NAMA_STATUS,
                PC.CLOSINGSUMMARY,
                PC.LESSONLEARNED,
                PC.FINALREMARK,
                PC.CLOSEDBY
            FROM T_PROJECT_CLOSING PC
            LEFT JOIN M_PROJECT P  ON P.ID   = PC.PROJECTID
            LEFT JOIN M_CLIENT  C  ON C.KODE = P.KODE_CLIENT
            LEFT JOIN M_STATUS  ST ON ST.ID  = PC.STATUSID
            WHERE PC.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'             => $row->ID,
                'PROJECTID'      => $row->PROJECTID,
                'KODE_PROJECT'   => $row->KODE_PROJECT,
                'NAMA_PROJECT'   => $row->NAMA_PROJECT,
                'NAMA_CLIENT'    => $row->NAMA_CLIENT,
                'CLOSINGDATE'    => $row->CLOSINGDATE,
                'STATUSID'       => $row->STATUSID,
                'NAMA_STATUS'    => $row->NAMA_STATUS,
                'CLOSINGSUMMARY' => $row->CLOSINGSUMMARY,
                'LESSONLEARNED'  => $row->LESSONLEARNED,
                'FINALREMARK'    => $row->FINALREMARK,
                'CLOSEDBY'       => $row->CLOSEDBY,
            ],
        ]);
    }

    public static function read_project($param)
    {
        $result = DB::select("
            SELECT P.ID, P.KODE, P.NAMA_PROJECT, C.NAMA_CLIENT
            FROM M_PROJECT P
            LEFT JOIN M_CLIENT C ON C.KODE = P.KODE_CLIENT
            WHERE P.ISACTIVE = 'YES'
            ORDER BY P.KODE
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
            @PROJECTID      INT,
            @CLOSINGDATE    DATE,
            @STATUSID       INT,
            @CLOSINGSUMMARY VARCHAR(MAX),
            @LESSONLEARNED  VARCHAR(MAX),
            @FINALREMARK    VARCHAR(MAX),
            @CLOSEDBY       VARCHAR(50);

        SELECT
            @PROJECTID      = PROJECTID,
            @CLOSINGDATE    = CLOSINGDATE,
            @STATUSID       = STATUSID,
            @CLOSINGSUMMARY = CLOSINGSUMMARY,
            @LESSONLEARNED  = LESSONLEARNED,
            @FINALREMARK    = FINALREMARK,
            @CLOSEDBY       = CLOSEDBY
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTID       INT,
            CLOSINGDATE     DATE,
            STATUSID        INT,
            CLOSINGSUMMARY  VARCHAR(MAX),
            LESSONLEARNED   VARCHAR(MAX),
            FINALREMARK     VARCHAR(MAX),
            CLOSEDBY        VARCHAR(50)
        );

        IF EXISTS (SELECT 1 FROM T_PROJECT_CLOSING WHERE PROJECTID = @PROJECTID)
        BEGIN
            SELECT 'false' AS success, 'Project ini sudah pernah ditutup.' AS message;
            RETURN;
        END

        DECLARE @TOTAL_SCHEDULE INT, @DONE_SCHEDULE INT;
        SELECT @TOTAL_SCHEDULE = COUNT(*) FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @PROJECTID;
        SELECT @DONE_SCHEDULE  = COUNT(*) FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @PROJECTID AND PROGRESS = 100;

        IF @TOTAL_SCHEDULE = 0
        BEGIN
            SELECT 'false' AS success, 'Project belum memiliki schedule.' AS message;
            RETURN;
        END

        IF @DONE_SCHEDULE < @TOTAL_SCHEDULE
        BEGIN
            SELECT 'false' AS success, 'Masih ada ' + CAST((@TOTAL_SCHEDULE - @DONE_SCHEDULE) AS VARCHAR) + ' schedule yang belum mencapai progress 100%.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_PROJECT_CLOSING (PROJECTID, CLOSINGDATE, STATUSID, CLOSINGSUMMARY, LESSONLEARNED, FINALREMARK, CLOSEDBY, SYSCREATEUSER, SYSCREATEDATE)
            VALUES (@PROJECTID, @CLOSINGDATE, @STATUSID, @CLOSINGSUMMARY, @LESSONLEARNED, @FINALREMARK, @CLOSEDBY, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Project Closing berhasil disimpan.' AS message;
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
            @PROJECTID      INT,
            @CLOSINGDATE    DATE,
            @STATUSID       INT,
            @CLOSINGSUMMARY VARCHAR(MAX),
            @LESSONLEARNED  VARCHAR(MAX),
            @FINALREMARK    VARCHAR(MAX),
            @CLOSEDBY       VARCHAR(50);

        SELECT
            @ID             = ID,
            @PROJECTID      = PROJECTID,
            @CLOSINGDATE    = CLOSINGDATE,
            @STATUSID       = STATUSID,
            @CLOSINGSUMMARY = CLOSINGSUMMARY,
            @LESSONLEARNED  = LESSONLEARNED,
            @FINALREMARK    = FINALREMARK,
            @CLOSEDBY       = CLOSEDBY
        FROM OPENJSON(@VDATA)
        WITH (
            ID              INT,
            PROJECTID       INT,
            CLOSINGDATE     DATE,
            STATUSID        INT,
            CLOSINGSUMMARY  VARCHAR(MAX),
            LESSONLEARNED   VARCHAR(MAX),
            FINALREMARK     VARCHAR(MAX),
            CLOSEDBY        VARCHAR(50)
        );

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_PROJECT_CLOSING SET PROJECTID = @PROJECTID, CLOSINGDATE = @CLOSINGDATE, STATUSID = @STATUSID, CLOSINGSUMMARY = @CLOSINGSUMMARY, LESSONLEARNED = @LESSONLEARNED, FINALREMARK = @FINALREMARK, CLOSEDBY = @CLOSEDBY, SYSUPDATEUSER = @VUSERLOGIN, SYSUPDATEDATE = GETDATE() WHERE ID = @ID;
            IF @@ROWCOUNT = 0 BEGIN ROLLBACK; SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message; RETURN; END
            COMMIT;
            SELECT 'true' AS success, 'Project Closing berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_PROJECT_CLOSING WHERE ID = @ID) BEGIN SELECT 'false' AS success, 'Data tidak ditemukan.' AS message; RETURN; END
            DELETE FROM T_PROJECT_CLOSING WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Project Closing berhasil dihapus.' AS message;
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
