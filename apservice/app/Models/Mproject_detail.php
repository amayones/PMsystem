<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_detail
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_project':
                return self::read_project($params);
            case 'read_chart':
                return self::read_chart($params);
            case 'download_file':
                return self::download_file($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $PROJECTID = isset($param['PROJECTID']) ? intval($param['PROJECTID']) : 0;
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                PS.ID               AS SCHEDULEID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.PROGRESS         AS SCHEDULE_PROGRESS,
                ST_PS.NAMA_STATUS   AS SCHEDULE_STATUS,
                COUNT(TK.ID)        AS TOTAL_TASK,
                ISNULL(AVG(CAST(TK.PROGRESS AS FLOAT)), 0) AS AVG_TASK_PROGRESS,
                COUNT(CASE WHEN TK.PROGRESS = 100 THEN 1 END) AS DONE_TASK,
                SUM(WL.HOURS)       AS TOTAL_HOURS
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P     ON P.ID    = PS.PROJECTID
            LEFT JOIN M_MILESTONE M     ON M.ID    = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST_PS ON ST_PS.ID = PS.STATUSID
            LEFT JOIN T_TASK      TK   ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_WORK_LOG  WL   ON WL.TASKID = TK.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY
                PS.ID, P.KODE, P.NAMA_PROJECT, M.NAMA_MILESTONE,
                PS.ACTIVITY, PS.PLANNEDSTARTDATE, PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE, PS.ACTUALENDDATE, PS.PROGRESS, ST_PS.NAMA_STATUS
            ORDER BY P.KODE, PS.ID";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function download_file($param)
    {
        $vdata     = isset($param['vdata']) ? json_decode($param['vdata'], true) : [];
        $PROJECTID = (isset($vdata['PROJECTID']) && $vdata['PROJECTID'] !== '') ? intval($vdata['PROJECTID']) : 0;
        $TAHUN = isset($vdata['TAHUN']) ? intval($vdata['TAHUN']) : 0;

        $query = "
            SELECT
                PS.ID               AS SCHEDULEID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                PS.PLANNEDSTARTDATE,
                PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE,
                PS.ACTUALENDDATE,
                PS.PROGRESS         AS SCHEDULE_PROGRESS,
                ST_PS.NAMA_STATUS   AS SCHEDULE_STATUS,
                COUNT(TK.ID)        AS TOTAL_TASK,
                ISNULL(AVG(CAST(TK.PROGRESS AS FLOAT)), 0) AS AVG_TASK_PROGRESS,
                COUNT(CASE WHEN TK.PROGRESS = 100 THEN 1 END) AS DONE_TASK,
                SUM(WL.HOURS)       AS TOTAL_HOURS
            FROM T_PROJECT_SCHEDULE PS
            LEFT JOIN M_PROJECT   P     ON P.ID    = PS.PROJECTID
            LEFT JOIN M_MILESTONE M     ON M.ID    = PS.MILESTONEID
            LEFT JOIN M_STATUS    ST_PS ON ST_PS.ID = PS.STATUSID
            LEFT JOIN T_TASK      TK   ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_WORK_LOG  WL   ON WL.TASKID = TK.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY
                PS.ID, P.KODE, P.NAMA_PROJECT, M.NAMA_MILESTONE,
                PS.ACTIVITY, PS.PLANNEDSTARTDATE, PS.PLANNEDENDDATE,
                PS.ACTUALSTARTDATE, PS.ACTUALENDDATE, PS.PROGRESS, ST_PS.NAMA_STATUS
            ORDER BY P.KODE, PS.ID";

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
        $dateTime      = new \DateTime();
        $fileName      = 'project_detail_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
        $TAHUN     = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                PS.ACTIVITY,
                ROUND(ISNULL(AVG(CAST(PS.PROGRESS AS FLOAT)), 0), 2) AS PROGRESS
            FROM T_PROJECT_SCHEDULE PS
            WHERE 1=1
        ";

        $bindings = [];

        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= " GROUP BY PS.ACTIVITY ORDER BY MIN(PS.PLANNEDSTARTDATE)";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows'    => $result,
        ]);
    }
}