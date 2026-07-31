<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtask_progress
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':     return self::read_data($params);
            case 'read_chart':    return self::read_chart($params);
            case 'read_project':  return self::read_project($params);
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
                TK.ID,
                TK.TASKNO,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                PR.NAMA_PRIORITY,
                ST.NAMA_STATUS,
                TK.STARTDATE,
                TK.DUEDATE,
                TK.PROGRESS,
                STUFF((
                    SELECT ', ' + E2.NAMA_EMPLOYEE
                    FROM T_TASK_ASSIGNMENT TA2
                    INNER JOIN M_EMPLOYEE E2 ON E2.ID = TA2.EMPLOYEEID
                    WHERE TA2.TASKID = TK.ID
                    FOR XML PATH(''), TYPE
                ).value('.','NVARCHAR(MAX)'), 1, 2, '') AS ASSIGNEES,
                (SELECT TOP 1 TL.LOGDATE FROM T_TASK_LOG TL WHERE TL.TASKID = TK.ID ORDER BY TL.ID DESC) AS LAST_LOG_DATE,
                (SELECT TOP 1 TL.NOTES  FROM T_TASK_LOG TL WHERE TL.TASKID = TK.ID ORDER BY TL.ID DESC) AS LAST_NOTES,
                ISNULL(SUM(WL.HOURS), 0) AS TOTAL_HOURS
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TK.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            LEFT JOIN T_WORK_LOG         WL ON WL.TASKID = TK.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(TK.STARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY
                TK.ID, TK.TASKNO, P.KODE, P.NAMA_PROJECT, M.NAMA_MILESTONE,
                PS.ACTIVITY, TK.TASKNAME, PR.NAMA_PRIORITY, ST.NAMA_STATUS,
                TK.STARTDATE, TK.DUEDATE, TK.PROGRESS
            ORDER BY P.KODE, TK.TASKNO";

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
                TK.ID,
                TK.TASKNO,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                PR.NAMA_PRIORITY,
                ST.NAMA_STATUS,
                TK.STARTDATE,
                TK.DUEDATE,
                TK.PROGRESS,
                STUFF((
                    SELECT ', ' + E2.NAMA_EMPLOYEE
                    FROM T_TASK_ASSIGNMENT TA2
                    INNER JOIN M_EMPLOYEE E2 ON E2.ID = TA2.EMPLOYEEID
                    WHERE TA2.TASKID = TK.ID
                    FOR XML PATH(''), TYPE
                ).value('.','NVARCHAR(MAX)'), 1, 2, '') AS ASSIGNEES,
                (SELECT TOP 1 TL.LOGDATE FROM T_TASK_LOG TL WHERE TL.TASKID = TK.ID ORDER BY TL.ID DESC) AS LAST_LOG_DATE,
                (SELECT TOP 1 TL.NOTES  FROM T_TASK_LOG TL WHERE TL.TASKID = TK.ID ORDER BY TL.ID DESC) AS LAST_NOTES,
                ISNULL(SUM(WL.HOURS), 0) AS TOTAL_HOURS
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN M_PRIORITY         PR ON PR.ID = TK.PRIORITYID
            LEFT JOIN M_STATUS           ST ON ST.ID = TK.STATUSID
            LEFT JOIN T_WORK_LOG         WL ON WL.TASKID = TK.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(TK.STARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY
                TK.ID, TK.TASKNO, P.KODE, P.NAMA_PROJECT, M.NAMA_MILESTONE,
                PS.ACTIVITY, TK.TASKNAME, PR.NAMA_PRIORITY, ST.NAMA_STATUS,
                TK.STARTDATE, TK.DUEDATE, TK.PROGRESS
            ORDER BY P.KODE, TK.TASKNO";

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
        $fileName      = 'task_progress_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                ST.NAMA_STATUS,
                COUNT(*) AS TOTAL
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_STATUS ST ON ST.ID = TK.STATUSID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(TK.STARTDATE) = ?";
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
}