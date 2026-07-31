<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mbudget_report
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
                PB.ID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PB.BUDGET_TYPE,
                PB.AMOUNT           AS BUDGET_AMOUNT,
                PB.DESCRIPTION      AS BUDGET_DESC,
                CONVERT(VARCHAR(10), P.START_DATE, 120) AS START_DATE,
                CONVERT(VARCHAR(10), P.END_DATE, 120)   AS END_DATE,
                ISNULL((
                    SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                ), 0)               AS TOTAL_INVOICE,
                ISNULL((
                    SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM
                    INNER JOIN T_INVOICE IV2 ON IV2.ID = PM.INVOICEID
                    WHERE IV2.PROJECTID = PB.PROJECTID
                ), 0)               AS TOTAL_PAYMENT,
                PB.AMOUNT - ISNULL((
                    SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                ), 0)               AS REMAINING,
                CASE WHEN PB.AMOUNT = 0 THEN 0
                    ELSE CAST(LEAST(ISNULL((
                        SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                    ), 0) * 100.0 / PB.AMOUNT, 100) AS DECIMAL(10,2))
                END                 AS REALIZATION_PCT
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN M_PROJECT P ON P.ID = PB.PROJECTID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PB.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY PB.ID, P.KODE, P.NAMA_PROJECT, PB.BUDGET_TYPE, PB.AMOUNT, PB.DESCRIPTION, PB.PROJECTID, P.START_DATE, P.END_DATE
                    ORDER BY P.KODE, PB.BUDGET_TYPE";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function download_file($param)
    {
        $PROJECTID = isset($param['PROJECTID']) ? intval($param['PROJECTID']) : 0;
        $TAHUN = isset($param['TAHUN']) ? intval($param['TAHUN']) : 0;

        // Use same query as read_data to ensure data consistency
        $query = "
            SELECT
                PB.ID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                PB.BUDGET_TYPE,
                PB.AMOUNT           AS BUDGET_AMOUNT,
                PB.DESCRIPTION      AS BUDGET_DESC,
                CONVERT(VARCHAR(10), P.START_DATE, 120) AS START_DATE,
                CONVERT(VARCHAR(10), P.END_DATE, 120)   AS END_DATE,
                ISNULL((
                    SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                ), 0)               AS TOTAL_INVOICE,
                ISNULL((
                    SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM
                    INNER JOIN T_INVOICE IV2 ON IV2.ID = PM.INVOICEID
                    WHERE IV2.PROJECTID = PB.PROJECTID
                ), 0)               AS TOTAL_PAYMENT,
                PB.AMOUNT - ISNULL((
                    SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                ), 0)               AS REMAINING,
                CASE WHEN PB.AMOUNT = 0 THEN 0
                    ELSE CAST(LEAST(ISNULL((
                        SELECT SUM(IV.AMOUNT) FROM T_INVOICE IV WHERE IV.PROJECTID = PB.PROJECTID
                    ), 0) * 100.0 / PB.AMOUNT, 100) AS DECIMAL(10,2))
                END                 AS REALIZATION_PCT
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN M_PROJECT P ON P.ID = PB.PROJECTID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PB.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " GROUP BY PB.ID, P.KODE, P.NAMA_PROJECT, PB.BUDGET_TYPE, PB.AMOUNT, PB.DESCRIPTION, PB.PROJECTID, P.START_DATE, P.END_DATE
                    ORDER BY P.KODE, PB.BUDGET_TYPE";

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
        $fileName  = 'budget_report_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
                PB.BUDGET_TYPE,
                ISNULL(SUM(PB.AMOUNT), 0) AS BUDGET_AMOUNT,
                ISNULL(SUM(IV.AMOUNT), 0) AS TOTAL_INVOICE,
                ISNULL(SUM(PM.AMOUNT), 0) AS TOTAL_PAYMENT
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN M_PROJECT P ON P.ID = PB.PROJECTID
            LEFT JOIN T_INVOICE IV ON IV.PROJECTID = PB.PROJECTID
            LEFT JOIN T_PAYMENT PM ON PM.INVOICEID = IV.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND PB.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(P.START_DATE) = ?";
            $bindings[] = $TAHUN;
        }

        $query .= "
            GROUP BY PB.BUDGET_TYPE
            ORDER BY PB.BUDGET_TYPE";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success' => 'true',
            'Rows' => $result,
            'TotalRows' => count($result),
        ]);
    }
}
