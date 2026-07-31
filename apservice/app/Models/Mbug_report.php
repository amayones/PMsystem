<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mbug_report
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_detail':   return self::read_detail($params);
            case 'read_task':     return self::read_task($params);
            case 'read_chart':    return self::read_chart($params);
            case 'read_project':  return self::read_project($params);
            case 'read_employee': return self::read_employee($params);
            case 'read_priority': return self::read_priority($params);
            case 'read_status':   return self::read_status($params);
            case 'proses_insert': return self::proses_insert($params);
            case 'proses_edit':   return self::proses_edit($params);
            case 'proses_delete': return self::proses_delete($params);
            case 'download_file': return self::download_file($params);
            default: return false;
        }
    }

    public static function read_data($param)
    {
        $PROJECTID = isset($param['PROJECTID']) ? intval($param['PROJECTID']) : 0;
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                BR.ID,
                BR.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                BR.BUGNO,
                BR.BUGDATE,
                BR.TITLE,
                BR.DESCRIPTION,
                BR.PRIORITYID,
                PR.NAMA_PRIORITY,
                BR.SEVERITY,
                BR.STATUSID,
                ST.NAMA_STATUS,
                BR.REPORTERID,
                E.NAMA_EMPLOYEE  AS NAMA_REPORTER,
                BR.TARGETDATE,
                BR.ACTUALDATE,
                BR.RESOLUTION,
                BR.REMARK,
                BR.SYSCREATEUSER AS CREATEUSER,
                BR.SYSCREATEDATE AS CREATEDATE,
                BR.SYSUPDATEUSER AS UPDATEUSER,
                BR.SYSUPDATEDATE AS UPDATEDATE
            FROM T_BUG_REPORT BR
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = BR.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = BR.STATUSID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = BR.REPORTERID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(BR.BUGDATE) = ?";
            $bindings[] = $TAHUN;
        }

        $columnMap = [
            'BUGNO'         => 'BR.BUGNO',
            'TITLE'         => 'BR.TITLE',
            'TASKNO'        => 'TK.TASKNO',
            'NAMA_PROJECT'  => 'P.NAMA_PROJECT',
            'NAMA_MILESTONE'=> 'M.NAMA_MILESTONE',
            'ACTIVITY'      => 'PS.ACTIVITY',
            'NAMA_PRIORITY' => 'PR.NAMA_PRIORITY',
            'SEVERITY'      => 'BR.SEVERITY',
            'NAMA_STATUS'   => 'ST.NAMA_STATUS',
            'NAMA_REPORTER' => 'E.NAMA_EMPLOYEE',
            'DESCRIPTION'   => 'BR.DESCRIPTION',
            'REMARK'        => 'BR.REMARK',
        ];

        $query = self::applyFilter($query, $bindings, $param, $columnMap);
        $query .= " ORDER BY BR.ID DESC";

        $result = DB::select($query, $bindings);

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
                BR.ID,
                BR.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                BR.BUGNO,
                BR.BUGDATE,
                BR.TITLE,
                BR.DESCRIPTION,
                BR.PRIORITYID,
                PR.NAMA_PRIORITY,
                BR.SEVERITY,
                BR.STATUSID,
                ST.NAMA_STATUS,
                BR.REPORTERID,
                E.NAMA_EMPLOYEE  AS NAMA_REPORTER,
                BR.TARGETDATE,
                BR.ACTUALDATE,
                BR.RESOLUTION,
                BR.REMARK
            FROM T_BUG_REPORT BR
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = BR.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = BR.STATUSID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = BR.REPORTERID
            WHERE BR.ID = ?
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
                'BUGNO'          => $row->BUGNO,
                'BUGDATE'        => $row->BUGDATE,
                'TITLE'          => $row->TITLE,
                'DESCRIPTION'    => $row->DESCRIPTION,
                'PRIORITYID'     => $row->PRIORITYID,
                'NAMA_PRIORITY'  => $row->NAMA_PRIORITY,
                'SEVERITY'       => $row->SEVERITY,
                'STATUSID'       => $row->STATUSID,
                'NAMA_STATUS'    => $row->NAMA_STATUS,
                'REPORTERID'     => $row->REPORTERID,
                'NAMA_REPORTER'  => $row->NAMA_REPORTER,
                'TARGETDATE'     => $row->TARGETDATE,
                'ACTUALDATE'     => $row->ACTUALDATE,
                'RESOLUTION'     => $row->RESOLUTION,
                'REMARK'         => $row->REMARK,
            ],
        ]);
    }

    public static function download_file($param)
    {
        $vdata     = isset($param['vdata']) ? json_decode($param['vdata'], true) : [];
        $PROJECTID = (isset($vdata['PROJECTID']) && $vdata['PROJECTID'] !== '') ? intval($vdata['PROJECTID']) : 0;
        $TAHUN = isset($vdata['TAHUN']) ? intval($vdata['TAHUN']) : 0;

        $query = "
            SELECT
                BR.ID,
                BR.TASKID,
                TK.TASKNO,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                BR.BUGNO,
                BR.BUGDATE,
                BR.TITLE,
                BR.DESCRIPTION,
                BR.PRIORITYID,
                PR.NAMA_PRIORITY,
                BR.SEVERITY,
                BR.STATUSID,
                ST.NAMA_STATUS,
                BR.REPORTERID,
                E.NAMA_EMPLOYEE  AS NAMA_REPORTER,
                BR.TARGETDATE,
                BR.ACTUALDATE,
                BR.RESOLUTION,
                BR.REMARK,
                BR.SYSCREATEUSER AS CREATEUSER,
                BR.SYSCREATEDATE AS CREATEDATE,
                BR.SYSUPDATEUSER AS UPDATEUSER,
                BR.SYSUPDATEDATE AS UPDATEDATE
            FROM T_BUG_REPORT BR
            LEFT JOIN T_TASK             TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = BR.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = BR.STATUSID
            LEFT JOIN M_EMPLOYEE         E  ON E.ID  = BR.REPORTERID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(BR.BUGDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " ORDER BY BR.ID DESC";

        $rows = DB::select($query, $bindings);
        $rows = array_map(fn($r) => (array) $r, $rows);

        $projectLabel = 'All_Project';
        if ($PROJECTID > 0) {
            $proj = DB::selectOne("SELECT NAMA_PROJECT FROM M_PROJECT WHERE ID = ?", [$PROJECTID]);
            if ($proj) {
                $projectLabel = preg_replace('/[^A-Za-z0-9]+/', '_', $proj->NAMA_PROJECT);
                $projectLabel = trim($projectLabel, '_');
            }
        }

        $tahunLabel = $TAHUN > 0 ? $TAHUN : 'All_Year';
        $dateTime  = new \DateTime();
        $fileName  = 'bug_report_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
        $directoryPath = base_path('z_download');

        if (!is_dir($directoryPath)) {
            mkdir($directoryPath, 0775, true);
        }

        $filePath = $directoryPath . '/' . $fileName;

        $writer = \Box\Spout\Writer\Common\Creator\WriterEntityFactory::createXLSXWriter();
        $writer->openToFile($filePath);

        if (!empty($rows)) {
            $header = array_keys($rows[0]);
            $writer->addRow(
                \Box\Spout\Writer\Common\Creator\WriterEntityFactory::createRowFromArray($header)
            );
            foreach ($rows as $row) {
                $writer->addRow(
                    \Box\Spout\Writer\Common\Creator\WriterEntityFactory::createRowFromArray($row)
                );
            }
        }

        $writer->close();

        return json_encode([
            'success'  => 'true',
            'filename' => 'apservice/z_download/' . $fileName,
        ]);
    }

    public static function read_task($param)
    {
        $result = DB::select("
            SELECT
                TK.ID,
                TK.TASKNO,
                TK.TASKNO + ' - ' + TK.TASKNAME AS TASKNO_NAME,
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

    public static function read_chart($param)
    {
        $PROJECTID = isset($param['PROJECTID']) ? intval($param['PROJECTID']) : 0;
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                ST.NAMA_STATUS,
                COUNT(*) AS TOTAL
            FROM T_BUG_REPORT BR
            LEFT JOIN T_TASK TK ON TK.ID = BR.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_STATUS ST ON ST.ID = BR.STATUSID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(BR.BUGDATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= "
            GROUP BY ST.NAMA_STATUS
            ORDER BY ST.NAMA_STATUS";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_employee($param)
    {
        $result = DB::select("SELECT ID, NIK, NAMA_EMPLOYEE FROM M_EMPLOYEE WHERE ISACTIVE = 'YES' ORDER BY NAMA_EMPLOYEE");
        return json_encode(['success' => 'true', 'Rows' => $result]);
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
            @TASKID      INT,
            @BUGNO       VARCHAR(50),
            @BUGDATE     DATE,
            @TITLE       VARCHAR(200),
            @DESCRIPTION VARCHAR(MAX),
            @PRIORITYID  INT,
            @SEVERITY    VARCHAR(20),
            @STATUSID    INT,
            @REPORTERID  INT,
            @TARGETDATE  DATE,
            @RESOLUTION  VARCHAR(MAX),
            @REMARK      VARCHAR(MAX);

        SELECT
            @TASKID      = TASKID,
            @BUGDATE     = BUGDATE,
            @TITLE       = TITLE,
            @DESCRIPTION = DESCRIPTION,
            @PRIORITYID  = PRIORITYID,
            @SEVERITY    = SEVERITY,
            @STATUSID    = STATUSID,
            @REPORTERID  = REPORTERID,
            @TARGETDATE  = TARGETDATE,
            @RESOLUTION  = RESOLUTION,
            @REMARK      = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            TASKID      INT,
            BUGDATE     DATE,
            TITLE       VARCHAR(200),
            DESCRIPTION VARCHAR(MAX),
            PRIORITYID  INT,
            SEVERITY    VARCHAR(20),
            STATUSID    INT,
            REPORTERID  INT,
            TARGETDATE  DATE,
            RESOLUTION  VARCHAR(MAX),
            REMARK      VARCHAR(MAX)
        );

        SELECT @BUGNO = 'BUG-' + RIGHT('0000' + CAST(ISNULL(MAX(CAST(SUBSTRING(BUGNO,5,4) AS INT)),0) + 1 AS VARCHAR), 4)
        FROM T_BUG_REPORT WHERE BUGNO LIKE 'BUG-%';

        IF @SEVERITY NOT IN ('Critical','High','Medium','Low')
        BEGIN
            SELECT 'false' AS success, 'Severity tidak valid.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO T_BUG_REPORT
                (TASKID, BUGNO, BUGDATE, TITLE, DESCRIPTION, PRIORITYID, SEVERITY,
                 STATUSID, REPORTERID, TARGETDATE, RESOLUTION, REMARK, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@TASKID, @BUGNO, @BUGDATE, @TITLE, @DESCRIPTION, @PRIORITYID, @SEVERITY,
                 @STATUSID, @REPORTERID, @TARGETDATE, @RESOLUTION, @REMARK, @VUSERLOGIN, GETDATE());

            COMMIT;
            SELECT 'true' AS success, 'Data Bug Report berhasil disimpan.' AS message;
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
            @ID          INT,
            @TASKID      INT,
            @BUGDATE     DATE,
            @TITLE       VARCHAR(200),
            @DESCRIPTION VARCHAR(MAX),
            @PRIORITYID  INT,
            @SEVERITY    VARCHAR(20),
            @STATUSID    INT,
            @REPORTERID  INT,
            @TARGETDATE  DATE,
            @ACTUALDATE  DATE,
            @RESOLUTION  VARCHAR(MAX),
            @REMARK      VARCHAR(MAX);

        SELECT
            @ID          = ID,
            @TASKID      = TASKID,
            @BUGDATE     = BUGDATE,
            @TITLE       = TITLE,
            @DESCRIPTION = DESCRIPTION,
            @PRIORITYID  = PRIORITYID,
            @SEVERITY    = SEVERITY,
            @STATUSID    = STATUSID,
            @REPORTERID  = REPORTERID,
            @TARGETDATE  = TARGETDATE,
            @ACTUALDATE  = ACTUALDATE,
            @RESOLUTION  = RESOLUTION,
            @REMARK      = REMARK
        FROM OPENJSON(@VDATA)
        WITH (
            ID          INT,
            TASKID      INT,
            BUGDATE     DATE,
            TITLE       VARCHAR(200),
            DESCRIPTION VARCHAR(MAX),
            PRIORITYID  INT,
            SEVERITY    VARCHAR(20),
            STATUSID    INT,
            REPORTERID  INT,
            TARGETDATE  DATE,
            ACTUALDATE  DATE,
            RESOLUTION  VARCHAR(MAX),
            REMARK      VARCHAR(MAX)
        );

        IF @SEVERITY NOT IN ('Critical','High','Medium','Low')
        BEGIN
            SELECT 'false' AS success, 'Severity tidak valid.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            UPDATE T_BUG_REPORT SET
                TASKID        = @TASKID,
                BUGDATE       = @BUGDATE,
                TITLE         = @TITLE,
                DESCRIPTION   = @DESCRIPTION,
                PRIORITYID    = @PRIORITYID,
                SEVERITY      = @SEVERITY,
                STATUSID      = @STATUSID,
                REPORTERID    = @REPORTERID,
                TARGETDATE    = @TARGETDATE,
                ACTUALDATE    = @ACTUALDATE,
                RESOLUTION    = @RESOLUTION,
                REMARK        = @REMARK,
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
            SELECT 'true' AS success, 'Data Bug Report berhasil diupdate.' AS message;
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
            IF NOT EXISTS (SELECT 1 FROM T_BUG_REPORT WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END
            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID = @ID;
            DELETE FROM T_BUG_REPORT        WHERE ID         = @ID;
            COMMIT;
            SELECT 'true' AS success, 'Data Bug Report berhasil dihapus.' AS message;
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
