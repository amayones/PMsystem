<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_summary
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_dashboard':
                return self::read_dashboard();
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
                P.ID,
                P.KODE,
                P.NAMA_PROJECT,
                P.START_DATE,
                P.END_DATE,
                P.PROJECT_MANAGER,
                E.NAMA_EMPLOYEE          AS NAMA_MANAGER,
                P.KODE_STATUS,
                P.DESCRIPTION,
                COUNT(DISTINCT PS.ID)    AS TOTAL_SCHEDULE,
                COUNT(DISTINCT TK.ID)    AS TOTAL_TASK,
                ISNULL(AVG(CAST(PS.PROGRESS AS FLOAT)), 0) AS AVG_PROGRESS,
                COUNT(DISTINCT CASE WHEN PS.PROGRESS = 100 THEN PS.ID END) AS DONE_SCHEDULE,
                COUNT(DISTINCT BR.ID)    AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS CLOSED_BUG,
                ISNULL(BG.TOTAL_BUDGET, 0)  AS TOTAL_BUDGET,
                ISNULL(IV.TOTAL_INVOICE, 0) AS TOTAL_INVOICE,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS TOTAL_PAYMENT
            FROM M_PROJECT P
            LEFT JOIN M_EMPLOYEE         E  ON E.NIK        = P.PROJECT_MANAGER
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.PROJECTID = P.ID
            LEFT JOIN T_TASK             TK ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID    = TK.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_BUDGET
                FROM T_PROJECT_BUDGET GROUP BY PROJECTID
            ) BG ON BG.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_INVOICE
                FROM T_INVOICE GROUP BY PROJECTID
            ) IV ON IV.PROJECTID = P.ID
            LEFT JOIN (
                SELECT IV2.PROJECTID, SUM(PM2.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM2
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM2.INVOICEID
                GROUP BY IV2.PROJECTID
            ) PM ON PM.PROJECTID = P.ID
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

        $columnMap = [
            'KODE'         => 'P.KODE',
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'NAMA_MANAGER' => 'E.NAMA_EMPLOYEE',
            'KODE_STATUS'  => 'P.KODE_STATUS',
            'DESCRIPTION'  => 'P.DESCRIPTION',
        ];

        $query = self::applyFilter($query, $bindings, $param, $columnMap);

        $query .= "
            GROUP BY
                P.ID, P.KODE, P.NAMA_PROJECT, P.START_DATE, P.END_DATE,
                P.PROJECT_MANAGER, E.NAMA_EMPLOYEE, P.KODE_STATUS, P.DESCRIPTION,
                BG.TOTAL_BUDGET, IV.TOTAL_INVOICE, PM.TOTAL_PAYMENT, SC.ID
            ORDER BY P.KODE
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
                P.KODE,
                P.NAMA_PROJECT,
                P.KODE_STATUS,
                E.NAMA_EMPLOYEE          AS NAMA_MANAGER,
                CONVERT(VARCHAR(10), P.START_DATE, 120) AS START_DATE,
                CONVERT(VARCHAR(10), P.END_DATE,   120) AS END_DATE,
                COUNT(DISTINCT PS.ID)    AS TOTAL_SCHEDULE,
                COUNT(DISTINCT TK.ID)    AS TOTAL_TASK,
                ISNULL(AVG(CAST(PS.PROGRESS AS FLOAT)), 0) AS AVG_PROGRESS,
                COUNT(DISTINCT CASE WHEN PS.PROGRESS = 100 THEN PS.ID END) AS DONE_SCHEDULE,
                COUNT(DISTINCT BR.ID)    AS TOTAL_BUG,
                COUNT(DISTINCT CASE WHEN BR.STATUSID = SC.ID THEN BR.ID END) AS CLOSED_BUG,
                ISNULL(BG.TOTAL_BUDGET, 0)  AS TOTAL_BUDGET,
                ISNULL(IV.TOTAL_INVOICE, 0) AS TOTAL_INVOICE,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS TOTAL_PAYMENT
            FROM M_PROJECT P
            LEFT JOIN M_EMPLOYEE         E  ON E.NIK        = P.PROJECT_MANAGER
            LEFT JOIN T_PROJECT_SCHEDULE PS ON PS.PROJECTID = P.ID
            LEFT JOIN T_TASK             TK ON TK.PROJECTSCHEDULEID = PS.ID
            LEFT JOIN T_BUG_REPORT       BR ON BR.TASKID    = TK.ID
            LEFT JOIN M_STATUS           SC ON UPPER(SC.NAMA_STATUS) = 'CLOSED' AND SC.ISACTIVE = 'YES'
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_BUDGET
                FROM T_PROJECT_BUDGET GROUP BY PROJECTID
            ) BG ON BG.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_INVOICE
                FROM T_INVOICE GROUP BY PROJECTID
            ) IV ON IV.PROJECTID = P.ID
            LEFT JOIN (
                SELECT IV2.PROJECTID, SUM(PM2.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM2
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM2.INVOICEID
                GROUP BY IV2.PROJECTID
            ) PM ON PM.PROJECTID = P.ID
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
                P.ID, P.KODE, P.NAMA_PROJECT, P.START_DATE, P.END_DATE,
                P.PROJECT_MANAGER, E.NAMA_EMPLOYEE, P.KODE_STATUS, P.DESCRIPTION,
                BG.TOTAL_BUDGET, IV.TOTAL_INVOICE, PM.TOTAL_PAYMENT, SC.ID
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
        $dateTime      = new \DateTime();
        $fileName      = 'project_summary_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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

    public static function read_dashboard()
    {
        $status = DB::select("
            SELECT
                P.KODE_STATUS AS STATUS,
                COUNT(*) AS TOTAL
            FROM M_PROJECT P
            WHERE P.ISACTIVE='YES'
            GROUP BY P.KODE_STATUS
            ORDER BY P.KODE_STATUS
        ");

        $budget = DB::select("
            SELECT
                P.NAMA_PROJECT AS PROJECT,
                ISNULL(BG.TOTAL_BUDGET,0) AS BUDGET,
                ISNULL(PM.TOTAL_PAYMENT,0) AS PAYMENT
            FROM M_PROJECT P

            LEFT JOIN(
                SELECT PROJECTID,
                    SUM(AMOUNT) TOTAL_BUDGET
                FROM T_PROJECT_BUDGET
                GROUP BY PROJECTID
            ) BG
                ON BG.PROJECTID=P.ID

            LEFT JOIN(
                SELECT
                    IV.PROJECTID,
                    SUM(PY.AMOUNT) TOTAL_PAYMENT
                FROM T_PAYMENT PY
                INNER JOIN T_INVOICE IV
                    ON IV.ID=PY.INVOICEID
                GROUP BY IV.PROJECTID
            ) PM
                ON PM.PROJECTID=P.ID

            WHERE P.ISACTIVE='YES'
            ORDER BY P.NAMA_PROJECT
        ");

        return json_encode([
            "success" => true,
            "status" => $status,
            "budget" => $budget
        ]);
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
