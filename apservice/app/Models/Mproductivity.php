<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproductivity
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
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
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                E.NIK,
                E.NAMA_EMPLOYEE,
                E.JABATAN,
                COUNT(DISTINCT TA.TASKID)   AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TA.TASKID END) AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100 THEN TA.TASKID END) AS ONGOING_TASK,
                ISNULL(SUM(WL.HOURS), 0)    AS TOTAL_HOURS,
                ISNULL(AVG(CAST(TK.PROGRESS AS FLOAT)), 0) AS AVG_PROGRESS,
                COUNT(DISTINCT TL.ID)       AS TOTAL_LOG
            FROM M_EMPLOYEE E
            LEFT JOIN T_TASK_ASSIGNMENT TA ON TA.EMPLOYEEID = E.ID
            LEFT JOIN T_TASK            TK ON TK.ID = TA.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN T_WORK_LOG        WL ON WL.TASKID = TK.ID
            LEFT JOIN T_TASK_LOG        TL ON TL.TASKID = TK.ID AND TL.SYSCREATEUSER = E.NIK
            WHERE E.ISACTIVE = 'YES'";

        $bindings = [];
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= "
            GROUP BY E.NIK, E.NAMA_EMPLOYEE, E.JABATAN
            ORDER BY TOTAL_TASK DESC, E.NAMA_EMPLOYEE
        ";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_chart($param)
    {
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        $query = "
            SELECT
                E.JABATAN,
                COUNT(DISTINCT TA.TASKID) AS TOTAL_TASK,
                ISNULL(SUM(WL.HOURS), 0) AS TOTAL_HOURS,
                ISNULL(AVG(CAST(TK.PROGRESS AS FLOAT)), 0) AS AVG_PROGRESS
            FROM M_EMPLOYEE E
            LEFT JOIN T_TASK_ASSIGNMENT TA ON TA.EMPLOYEEID = E.ID
            LEFT JOIN T_TASK TK ON TK.ID = TA.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN T_WORK_LOG WL ON WL.TASKID = TK.ID
            WHERE E.ISACTIVE = 'YES'";

        $bindings = [];
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= "
            GROUP BY E.JABATAN
            ORDER BY TOTAL_TASK DESC
        ";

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
                E.NIK,
                E.NAMA_EMPLOYEE,
                E.JABATAN,
                COUNT(DISTINCT TA.TASKID)   AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TA.TASKID END) AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100 THEN TA.TASKID END) AS ONGOING_TASK,
                ISNULL(SUM(WL.HOURS), 0)    AS TOTAL_HOURS,
                ISNULL(AVG(CAST(TK.PROGRESS AS FLOAT)), 0) AS AVG_PROGRESS,
                COUNT(DISTINCT TL.ID)       AS TOTAL_LOG
            FROM M_EMPLOYEE E
            LEFT JOIN T_TASK_ASSIGNMENT TA ON TA.EMPLOYEEID = E.ID
            LEFT JOIN T_TASK            TK ON TK.ID = TA.TASKID
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN T_WORK_LOG        WL ON WL.TASKID = TK.ID
            LEFT JOIN T_TASK_LOG        TL ON TL.TASKID = TK.ID AND TL.SYSCREATEUSER = E.NIK
            WHERE E.ISACTIVE = 'YES'";

        $bindings = [];
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        if ($PROJECTID > 0) {
            $query .= " AND TK.PROJECTSCHEDULEID IN (
                SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = ?
            )";
            $bindings[] = $PROJECTID;
        }
        $query .= "
            GROUP BY E.NIK, E.NAMA_EMPLOYEE, E.JABATAN
            ORDER BY TOTAL_TASK DESC, E.NAMA_EMPLOYEE
        ";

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
        $fileName      = 'productivity_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
}
