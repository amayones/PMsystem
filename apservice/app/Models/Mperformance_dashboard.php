<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mperformance_dashboard
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_chart':
                return self::read_chart($params);
            case 'read_project':
                return self::read_project($params);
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
                E.NIK,
                E.NAMA_EMPLOYEE,
                E.JABATAN,
                P.NAMA_PROJECT,
                COUNT(DISTINCT TA.TASKID)                                                        AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TA.TASKID END)                  AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100  THEN TA.TASKID END)                 AS ONGOING_TASK,
                ISNULL(CAST(AVG(CAST(TK.PROGRESS AS FLOAT)) AS DECIMAL(5,2)), 0)                AS AVG_PROGRESS,
                ISNULL(SUM(WL.HOURS), 0)                                                         AS TOTAL_HOURS,
                COUNT(DISTINCT TL.ID)                                                            AS TOTAL_LOG,
                COUNT(DISTINCT BR.ID)                                                            AS TOTAL_BUG,
                COUNT(DISTINCT TR.ID)                                                            AS TOTAL_TC
            FROM M_EMPLOYEE E
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.EMPLOYEEID = E.ID
            INNER JOIN T_TASK            TK ON TK.ID = TA.TASKID
            INNER JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            INNER JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN  T_WORK_LOG         WL ON WL.TASKID = TK.ID AND WL.SYSCREATEUSER = E.NIK
            LEFT JOIN  T_TASK_LOG         TL ON TL.TASKID = TK.ID AND TL.SYSCREATEUSER = E.NIK
            LEFT JOIN  T_BUG_REPORT       BR ON BR.TASKID = TK.ID AND BR.REPORTERID = E.ID
            LEFT JOIN  T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN  T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID AND TR.TESTERID = E.ID
            WHERE E.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= "
            GROUP BY E.NIK, E.NAMA_EMPLOYEE, E.JABATAN, P.ID, P.NAMA_PROJECT
            ORDER BY P.NAMA_PROJECT, TOTAL_TASK DESC, E.NAMA_EMPLOYEE";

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
                P.NAMA_PROJECT,
                COUNT(DISTINCT TA.TASKID)                                                        AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TA.TASKID END)                  AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100  THEN TA.TASKID END)                 AS ONGOING_TASK,
                ISNULL(CAST(AVG(CAST(TK.PROGRESS AS FLOAT)) AS DECIMAL(5,2)), 0)                AS AVG_PROGRESS,
                ISNULL(SUM(WL.HOURS), 0)                                                         AS TOTAL_HOURS,
                COUNT(DISTINCT TL.ID)                                                            AS TOTAL_LOG,
                COUNT(DISTINCT BR.ID)                                                            AS TOTAL_BUG,
                COUNT(DISTINCT TR.ID)                                                            AS TOTAL_TC
            FROM M_EMPLOYEE E
            INNER JOIN T_TASK_ASSIGNMENT TA ON TA.EMPLOYEEID = E.ID
            INNER JOIN T_TASK            TK ON TK.ID = TA.TASKID
            INNER JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            INNER JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN  T_WORK_LOG         WL ON WL.TASKID = TK.ID AND WL.SYSCREATEUSER = E.NIK
            LEFT JOIN  T_TASK_LOG         TL ON TL.TASKID = TK.ID AND TL.SYSCREATEUSER = E.NIK
            LEFT JOIN  T_BUG_REPORT       BR ON BR.TASKID = TK.ID AND BR.REPORTERID = E.ID
            LEFT JOIN  T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN  T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID AND TR.TESTERID = E.ID
            WHERE E.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PS.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= "
            GROUP BY E.NIK, E.NAMA_EMPLOYEE, E.JABATAN, P.ID, P.NAMA_PROJECT
            ORDER BY P.NAMA_PROJECT, TOTAL_TASK DESC, E.NAMA_EMPLOYEE";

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
        $fileName  = 'performance_dashboard_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
                P.NAMA_PROJECT,
                COUNT(DISTINCT TA.TASKID) AS TOTAL_TASK,
                ISNULL(SUM(WL.HOURS), 0) AS TOTAL_HOURS,
                ISNULL(CAST(AVG(CAST(TK.PROGRESS AS FLOAT)) AS DECIMAL(5,2)), 0) AS AVG_PROGRESS,
                COUNT(DISTINCT BR.ID) AS TOTAL_BUG,
                COUNT(DISTINCT TR.ID) AS TOTAL_TC
            FROM M_PROJECT P
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.PROJECTID = P.ID
            LEFT JOIN T_TASK TK ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_TASK_ASSIGNMENT TA ON TA.TASKID = TK.ID
            LEFT JOIN T_WORK_LOG WL ON WL.TASKID = TK.ID
            LEFT JOIN (
                SELECT TK2.ID
                FROM T_TASK TK2
                INNER JOIN T_BUG_REPORT BR ON BR.TASKID = TK2.ID
                GROUP BY TK2.ID
            ) BR ON BR.ID = TK.ID
            LEFT JOIN (
                SELECT TK3.ID
                FROM T_TASK TK3
                INNER JOIN T_TEST_CASE TC ON TC.TASKID = TK3.ID
                INNER JOIN T_TESTING_RESULT TR ON TR.TESTCASEID = TC.ID
                GROUP BY TK3.ID
            ) TR ON TR.ID = TK.ID
            WHERE P.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND P.ID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(PS.PLANNEDSTARTDATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= "
            GROUP BY P.ID, P.NAMA_PROJECT
            ORDER BY P.NAMA_PROJECT";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }
}
