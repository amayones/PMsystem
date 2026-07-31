<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mkpi_dashboard
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':    return self::read_data($params);
            case 'read_chart':   return self::read_chart($params);
            case 'read_project': return self::read_project($params);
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
                P.ID,
                P.KODE,
                P.NAMA_PROJECT,
                P.KODE_STATUS,
                COUNT(DISTINCT PS.ID)    AS TOTAL_SCHEDULE,
                COUNT(DISTINCT TK.ID)    AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TK.ID END) AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100  THEN TK.ID END) AS ONGOING_TASK,
                ISNULL(CAST(AVG(CAST(TK.PROGRESS AS FLOAT)) AS DECIMAL(5,2)), 0) AS AVG_TASK_PROGRESS,
                COUNT(DISTINCT BR.ID)    AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS BUG_CLOSED,
                COUNT(DISTINCT CASE WHEN BR.STATUSID <> SC.ID AND BR.ID IS NOT NULL THEN BR.ID END) AS BUG_OPEN,
                COUNT(DISTINCT TC.ID)    AS TOTAL_TESTCASE,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Pass' THEN TR.ID END) AS TESTCASE_PASS,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Fail' THEN TR.ID END) AS TESTCASE_FAIL,
                ISNULL(BG.TOTAL_BUDGET, 0)  AS TOTAL_BUDGET,
                ISNULL(IV.TOTAL_INVOICE, 0) AS TOTAL_INVOICE,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS TOTAL_PAYMENT,
                ISNULL(IV.TOTAL_INVOICE, 0) - ISNULL(PM.TOTAL_PAYMENT, 0) AS OUTSTANDING,
                ISNULL(WL.TOTAL_HOURS, 0)   AS TOTAL_HOURS
            FROM M_PROJECT P
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.PROJECTID = P.ID
            LEFT JOIN T_TASK             TK ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID = TK.ID
            LEFT JOIN T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_BUDGET FROM T_PROJECT_BUDGET GROUP BY PROJECTID
            ) BG ON BG.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_INVOICE FROM T_INVOICE GROUP BY PROJECTID
            ) IV ON IV.PROJECTID = P.ID
            LEFT JOIN (
                SELECT IV2.PROJECTID, SUM(PM2.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM2
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM2.INVOICEID
                GROUP BY IV2.PROJECTID
            ) PM ON PM.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PS2.PROJECTID, SUM(WL2.HOURS) AS TOTAL_HOURS
                FROM T_WORK_LOG WL2
                INNER JOIN T_TASK TK2 ON TK2.ID = WL2.TASKID
                INNER JOIN T_PROJECT_SCHEDULE PS2 ON PS2.ID = TK2.PROJECTSCHEDULEID
                GROUP BY PS2.PROJECTID
            ) WL ON WL.PROJECTID = P.ID
            WHERE P.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND P.ID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= "
            GROUP BY
                P.ID, P.KODE, P.NAMA_PROJECT, P.KODE_STATUS,
                BG.TOTAL_BUDGET, IV.TOTAL_INVOICE, PM.TOTAL_PAYMENT, WL.TOTAL_HOURS, SC.ID
            ORDER BY P.KODE";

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
                P.ID,
                P.KODE,
                P.NAMA_PROJECT,
                P.KODE_STATUS,
                COUNT(DISTINCT PS.ID)    AS TOTAL_SCHEDULE,
                COUNT(DISTINCT TK.ID)    AS TOTAL_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS = 100 THEN TK.ID END) AS DONE_TASK,
                COUNT(DISTINCT CASE WHEN TK.PROGRESS < 100  THEN TK.ID END) AS ONGOING_TASK,
                ISNULL(CAST(AVG(CAST(TK.PROGRESS AS FLOAT)) AS DECIMAL(5,2)), 0) AS AVG_TASK_PROGRESS,
                COUNT(DISTINCT BR.ID)    AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS BUG_CLOSED,
                COUNT(DISTINCT CASE WHEN BR.STATUSID <> SC.ID AND BR.ID IS NOT NULL THEN BR.ID END) AS BUG_OPEN,
                COUNT(DISTINCT TC.ID)    AS TOTAL_TESTCASE,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Pass' THEN TR.ID END) AS TESTCASE_PASS,
                COUNT(DISTINCT CASE WHEN TR.RESULT = 'Fail' THEN TR.ID END) AS TESTCASE_FAIL,
                ISNULL(BG.TOTAL_BUDGET, 0)  AS TOTAL_BUDGET,
                ISNULL(IV.TOTAL_INVOICE, 0) AS TOTAL_INVOICE,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS TOTAL_PAYMENT,
                ISNULL(IV.TOTAL_INVOICE, 0) - ISNULL(PM.TOTAL_PAYMENT, 0) AS OUTSTANDING,
                ISNULL(WL.TOTAL_HOURS, 0)   AS TOTAL_HOURS
            FROM M_PROJECT P
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.PROJECTID = P.ID
            LEFT JOIN T_TASK             TK ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID = TK.ID
            LEFT JOIN T_TEST_CASE        TC ON TC.TASKID = TK.ID
            LEFT JOIN T_TESTING_RESULT   TR ON TR.TESTCASEID = TC.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_BUDGET FROM T_PROJECT_BUDGET GROUP BY PROJECTID
            ) BG ON BG.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_INVOICE FROM T_INVOICE GROUP BY PROJECTID
            ) IV ON IV.PROJECTID = P.ID
            LEFT JOIN (
                SELECT IV2.PROJECTID, SUM(PM2.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM2
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM2.INVOICEID
                GROUP BY IV2.PROJECTID
            ) PM ON PM.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PS2.PROJECTID, SUM(WL2.HOURS) AS TOTAL_HOURS
                FROM T_WORK_LOG WL2
                INNER JOIN T_TASK TK2 ON TK2.ID = WL2.TASKID
                INNER JOIN T_PROJECT_SCHEDULE PS2 ON PS2.ID = TK2.PROJECTSCHEDULEID
                GROUP BY PS2.PROJECTID
            ) WL ON WL.PROJECTID = P.ID
            WHERE P.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND P.ID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= "
            GROUP BY
                P.ID, P.KODE, P.NAMA_PROJECT, P.KODE_STATUS,
                BG.TOTAL_BUDGET, IV.TOTAL_INVOICE, PM.TOTAL_PAYMENT, WL.TOTAL_HOURS, SC.ID
            ORDER BY P.KODE";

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
        $fileName  = 'kpi_dashboard_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
                P.KODE_STATUS,
                COUNT(*) AS TOTAL
            FROM M_PROJECT P
            WHERE P.ISACTIVE = 'YES'";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND P.ID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= "
            GROUP BY P.KODE_STATUS
            ORDER BY P.KODE_STATUS";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }
}