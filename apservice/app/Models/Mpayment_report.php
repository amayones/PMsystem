<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mpayment_report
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
                IV.ID               AS INVOICEID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                IV.DUE_DATE,
                IV.AMOUNT           AS INVOICE_AMOUNT,
                ST.NAMA_STATUS,
                ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS PAID_AMOUNT,
                IV.AMOUNT - ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS OUTSTANDING,
                (SELECT TOP 1 PM2.PAYMENT_DATE FROM T_PAYMENT PM2 WHERE PM2.INVOICEID = IV.ID ORDER BY PM2.ID DESC) AS LAST_PAYMENT_DATE,
                IV.DESCRIPTION
            FROM T_INVOICE IV
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            LEFT JOIN M_STATUS  ST ON ST.ID = IV.STATUSID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND IV.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(IV.INVOICE_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " ORDER BY IV.INVOICE_DATE DESC, IV.ID DESC";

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
                IV.ID               AS INVOICEID,
                P.KODE              AS KODE_PROJECT,
                P.NAMA_PROJECT,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                IV.DUE_DATE,
                IV.AMOUNT           AS INVOICE_AMOUNT,
                ST.NAMA_STATUS,
                ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS PAID_AMOUNT,
                IV.AMOUNT - ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS OUTSTANDING,
                (SELECT TOP 1 PM2.PAYMENT_DATE FROM T_PAYMENT PM2 WHERE PM2.INVOICEID = IV.ID ORDER BY PM2.ID DESC) AS LAST_PAYMENT_DATE,
                IV.DESCRIPTION
            FROM T_INVOICE IV
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            LEFT JOIN M_STATUS  ST ON ST.ID = IV.STATUSID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND IV.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(IV.INVOICE_DATE) = ?";
            $bindings[] = $TAHUN;
        }
        $query .= " ORDER BY IV.INVOICE_DATE DESC, IV.ID DESC";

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
        $fileName  = 'payment_report_' . $tahunLabel . '_' . $projectLabel . '_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
                COUNT(*) AS TOTAL,
                SUM(IV.AMOUNT) AS TOTAL_AMOUNT,
                SUM(IV.AMOUNT) - SUM(ISNULL(PM_TOTAL.PAID, 0)) AS OUTSTANDING
            FROM T_INVOICE IV
            LEFT JOIN M_STATUS ST ON ST.ID = IV.STATUSID
            LEFT JOIN (
                SELECT INVOICEID, SUM(AMOUNT) AS PAID
                FROM T_PAYMENT
                GROUP BY INVOICEID
            ) PM_TOTAL ON PM_TOTAL.INVOICEID = IV.ID
            WHERE 1=1";

        $bindings = [];
        if ($PROJECTID > 0) {
            $query .= " AND IV.PROJECTID = ?";
            $bindings[] = $PROJECTID;
        }
        if ($TAHUN > 0) {
            $query .= " AND YEAR(IV.INVOICE_DATE) = ?";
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