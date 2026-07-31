<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_progress
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_status':
                return self::read_status($params);
            case 'proses_edit':
                return self::proses_edit($params);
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
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.PROGRESS,
                PS.STATUSID,
                ST.NAMA_STATUS,
                PS.REMARK,
                PP.PROGRESSDATE,
                PS.SYSCREATEUSER    AS CREATEUSER,
                PS.SYSCREATEDATE    AS CREATEDATE,
                PS.SYSUPDATEUSER    AS UPDATEUSER,
                PS.SYSUPDATEDATE    AS UPDATEDATE
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST ON ST.ID = PS.STATUSID
            OUTER APPLY (
                SELECT TOP 1 PROGRESSDATE
                FROM T_PROJECT_PROGRESS
                WHERE PROJECTSCHEDULEID = PS.ID
                ORDER BY PROGRESSDATE DESC
            ) PP
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'ACTIVITY'     => 'PS.ACTIVITY',
            'NAMA_STATUS'  => 'ST.NAMA_STATUS',
            'REMARK'       => 'PS.REMARK',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY PS.ID DESC";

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
                PS.ID,
                PS.PROJECTID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PS.MILESTONEID,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.PROGRESS,
                PS.STATUSID,
                ST.NAMA_STATUS,
                PS.REMARK,
                PP.PROGRESSDATE
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST ON ST.ID = PS.STATUSID
            OUTER APPLY (
                SELECT TOP 1 PROGRESSDATE
                FROM T_PROJECT_PROGRESS
                WHERE PROJECTSCHEDULEID = PS.ID
                ORDER BY PROGRESSDATE DESC
            ) PP
            WHERE PS.ID = :id
        ";

        $result = DB::select($sql, ['id' => $param['ID']]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data tidak ditemukan.',
            ]);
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
                'NAMA_MILESTONE'   => $row->NAMA_MILESTONE,
                'ACTIVITY'         => $row->ACTIVITY,
                'PLANNEDSTARTDATE' => $row->PLANNEDSTARTDATE,
                'PLANNEDENDDATE'   => $row->PLANNEDENDDATE,
                'ACTUALSTARTDATE'  => $row->ACTUALSTARTDATE,
                'ACTUALENDDATE'    => $row->ACTUALENDDATE,
                'PROGRESS'         => $row->PROGRESS,
                'STATUSID'         => $row->STATUSID,
                'NAMA_STATUS'      => $row->NAMA_STATUS,
                'REMARK'           => $row->REMARK,
                'PROGRESSDATE'     => $row->PROGRESSDATE,
            ],
        ]);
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

    public static function proses_edit($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @ID           INT,
            @PROGRESSDATE DATE,
            @PROGRESS     INT,
            @STATUSID     INT,
            @REMARK       VARCHAR(MAX);

        SELECT
            @ID           = ID,
            @PROGRESSDATE = PROGRESSDATE,
            @PROGRESS     = PROGRESS,
            @STATUSID     = STATUSID,
            @REMARK       = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID           INT,
            PROGRESSDATE DATE,
            PROGRESS     INT,
            STATUSID     INT,
            REMARK       VARCHAR(MAX)
        );

        IF NOT EXISTS (SELECT 1 FROM T_PROJECT_SCHEDULE WHERE ID = @ID)
        BEGIN
            SELECT 'false' AS success, 'Data Schedule tidak ditemukan.' AS message;
            RETURN;
        END

        IF @PROGRESSDATE IS NULL
        BEGIN
            SELECT 'false' AS success, 'Progress Date wajib diisi.' AS message;
            RETURN;
        END

        IF @STATUSID IS NULL
        BEGIN
            SELECT 'false' AS success, 'Status wajib dipilih.' AS message;
            RETURN;
        END

        IF @PROGRESS IS NULL OR @PROGRESS < 0 OR @PROGRESS > 100
        BEGIN
            SELECT 'false' AS success, 'Progress harus di antara 0 - 100.' AS message;
            RETURN;
        END

        DECLARE @LAST_PROGRESS INT;
        SELECT @LAST_PROGRESS = MAX(PROGRESS) FROM T_PROJECT_PROGRESS WHERE PROJECTSCHEDULEID = @ID;
        IF @LAST_PROGRESS IS NOT NULL AND @PROGRESS < @LAST_PROGRESS
        BEGIN
            SELECT 'false' AS success, 'Progress tidak boleh lebih kecil dari progress sebelumnya (' + CAST(@LAST_PROGRESS AS VARCHAR) + '%).' AS message;
            RETURN;
        END

        DECLARE @LAST_DATE DATE;
        SELECT @LAST_DATE = MAX(PROGRESSDATE) FROM T_PROJECT_PROGRESS WHERE PROJECTSCHEDULEID = @ID;
        IF @LAST_DATE IS NOT NULL AND @PROGRESSDATE < @LAST_DATE
        BEGIN
            SELECT 'false' AS success, 'Progress Date tidak boleh lebih kecil dari tanggal progress sebelumnya.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_PROJECT_PROGRESS (PROJECTSCHEDULEID, PROGRESSDATE, PROGRESS, STATUSID, REMARK, SYSCREATEUSER, SYSCREATEDATE)
            VALUES (@ID, @PROGRESSDATE, @PROGRESS, @STATUSID, @REMARK, @VUSERLOGIN, GETDATE());

            UPDATE T_PROJECT_SCHEDULE
            SET PROGRESS = @PROGRESS, STATUSID = @STATUSID, REMARK = @REMARK,
                SYSUPDATEUSER = @VUSERLOGIN, SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Progress berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $param['VUSERLOGIN']]);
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
