<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mtesting_report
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
                TK.ID               AS TASKID,
                TK.TASKNO,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                CONVERT(VARCHAR(10), TK.STARTDATE, 120) AS STARTDATE,
                CONVERT(VARCHAR(10), TK.DUEDATE, 120)   AS DUEDATE,
                COUNT(DISTINCT TC.ID)   AS TOTAL_TESTCASE,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Pass' THEN TR.ID END) AS TC_PASS,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Fail' THEN TR.ID END) AS TC_FAIL,
                COUNT(DISTINCT CASE WHEN TR.RESULT IS NULL  THEN TC.ID END) AS TC_NOTRUN,
                COUNT(DISTINCT BR.ID)   AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Critical' THEN BR.ID END) AS BUG_CRITICAL,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'High'     THEN BR.ID END) AS BUG_HIGH,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Medium'   THEN BR.ID END) AS BUG_MEDIUM,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Low'      THEN BR.ID END) AS BUG_LOW,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS BUG_CLOSED
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID = TK.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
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
                TK.ID, TK.TASKNO, P.KODE, P.NAMA_PROJECT,
                M.NAMA_MILESTONE, PS.ACTIVITY, TK.TASKNAME, TK.STARTDATE, TK.DUEDATE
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
                TK.ID               AS TASKID,
                TK.TASKNO,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                M.NAMA_MILESTONE,
                PS.ACTIVITY,
                TK.TASKNAME,
                CONVERT(VARCHAR(10), TK.STARTDATE, 120) AS STARTDATE,
                CONVERT(VARCHAR(10), TK.DUEDATE, 120)   AS DUEDATE,
                COUNT(DISTINCT TC.ID)   AS TOTAL_TESTCASE,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Pass' THEN TR.ID END) AS TC_PASS,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Fail' THEN TR.ID END) AS TC_FAIL,
                COUNT(DISTINCT CASE WHEN TR.RESULT IS NULL  THEN TC.ID END) AS TC_NOTRUN,
                COUNT(DISTINCT BR.ID)   AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Critical' THEN BR.ID END) AS BUG_CRITICAL,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'High'     THEN BR.ID END) AS BUG_HIGH,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Medium'   THEN BR.ID END) AS BUG_MEDIUM,
                COUNT(DISTINCT CASE WHEN BR.SEVERITY = 'Low'      THEN BR.ID END) AS BUG_LOW,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS BUG_CLOSED
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN M_PROJECT          P  ON P.ID  = PS.PROJECTID
            LEFT JOIN M_MILESTONE        M  ON M.ID  = PS.MILESTONEID
            LEFT JOIN T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID = TK.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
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
                TK.ID, TK.TASKNO, P.KODE, P.NAMA_PROJECT,
                M.NAMA_MILESTONE, PS.ACTIVITY, TK.TASKNAME, TK.STARTDATE, TK.DUEDATE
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
        $fileName      = 'testing_report_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
                CASE 
                    WHEN TR.RESULT = 'Pass' THEN 'Pass'
                    WHEN TR.RESULT = 'Fail' THEN 'Fail'
                    ELSE 'Not Run'
                END AS RESULT_STATUS,
                COUNT(*) AS TOTAL
            FROM T_TASK TK
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.ID = TK.PROJECTSCHEDULEID
            LEFT JOIN T_TEST_CASE TC ON TC.TASKID = TK.ID
            LEFT JOIN T_TESTING_RESULT TR ON TR.TESTCASEID = TC.ID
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

        $query .= "
            GROUP BY 
                CASE 
                    WHEN TR.RESULT = 'Pass' THEN 'Pass'
                    WHEN TR.RESULT = 'Fail' THEN 'Fail'
                    ELSE 'Not Run'
                END
            ORDER BY RESULT_STATUS";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }
}
