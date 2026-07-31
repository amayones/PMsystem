<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mbudget_realization
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $result = DB::select("
            SELECT
                P.ID            AS PROJECTID,
                P.KODE          AS KODE_PROJECT,
                P.NAMA_PROJECT,
                P.START_DATE,
                P.END_DATE,
                ISNULL(BG.TOTAL_BUDGET, 0)  AS TOTAL_BUDGET,
                ISNULL(IV.TOTAL_INVOICE, 0) AS TOTAL_INVOICE,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS TOTAL_PAYMENT,
                ISNULL(IV.TOTAL_INVOICE, 0) - ISNULL(PM.TOTAL_PAYMENT, 0) AS OUTSTANDING,
                ISNULL(BG.TOTAL_BUDGET, 0)  - ISNULL(IV.TOTAL_INVOICE, 0) AS BUDGET_REMAINING,
                CASE
                    WHEN ISNULL(BG.TOTAL_BUDGET, 0) = 0 THEN 0
                    ELSE CAST(LEAST(ISNULL(IV.TOTAL_INVOICE, 0) * 100.0 / ISNULL(BG.TOTAL_BUDGET, 0), 100) AS DECIMAL(5,2))
                END AS REALIZATION_PCT
            FROM M_PROJECT P
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_BUDGET
                FROM T_PROJECT_BUDGET
                GROUP BY PROJECTID
            ) BG ON BG.PROJECTID = P.ID
            LEFT JOIN (
                SELECT PROJECTID, SUM(AMOUNT) AS TOTAL_INVOICE
                FROM T_INVOICE
                GROUP BY PROJECTID
            ) IV ON IV.PROJECTID = P.ID
            LEFT JOIN (
                SELECT IV2.PROJECTID, SUM(PM.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM.INVOICEID
                GROUP BY IV2.PROJECTID
            ) PM ON PM.PROJECTID = P.ID
            WHERE P.ISACTIVE = 'YES'
            ORDER BY P.KODE
        ");

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $PROJECTID = $param['PROJECTID'];

        $result = DB::select("
            SELECT
                PB.ID,
                PB.BUDGET_TYPE,
                PB.AMOUNT AS BUDGET_AMOUNT,
                ISNULL(IV.TOTAL_INVOICE, 0) AS INVOICE_AMOUNT,
                ISNULL(PM.TOTAL_PAYMENT, 0) AS PAYMENT_AMOUNT,
                PB.AMOUNT - ISNULL(IV.TOTAL_INVOICE, 0) AS REMAINING,
                CASE
                    WHEN PB.AMOUNT = 0 THEN 0
                    ELSE CAST(LEAST(ISNULL(IV.TOTAL_INVOICE, 0) * 100.0 / PB.AMOUNT, 100) AS DECIMAL(5,2))
                END AS REALIZATION_PCT
            FROM T_PROJECT_BUDGET PB
            LEFT JOIN (
                SELECT BUDGETID, SUM(AMOUNT) AS TOTAL_INVOICE
                FROM T_INVOICE
                 GROUP BY BUDGETID
            ) IV ON IV.BUDGETID = PB.ID
            LEFT JOIN (
                SELECT IV2.BUDGETID, SUM(PM.AMOUNT) AS TOTAL_PAYMENT
                FROM T_PAYMENT PM
                INNER JOIN T_INVOICE IV2 ON IV2.ID = PM.INVOICEID
                GROUP BY IV2.BUDGETID
            ) PM ON PM.BUDGETID = PB.ID
            WHERE PB.PROJECTID = ?
            ORDER BY PB.BUDGET_TYPE
        ", [$PROJECTID]);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }
}
