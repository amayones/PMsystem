<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Minvoice
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_project':
                return self::read_project($params);
            case 'read_status':
                return self::read_status($params);
            case 'read_budget_type':
                return self::read_budget_type($params);
            case 'proses_insert':
                return self::proses_insert($params);
            case 'proses_edit':
                return self::proses_edit($params);
            case 'proses_delete':
                return self::proses_delete($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                IV.ID,
                IV.PROJECTID,
                P.KODE          AS KODE_PROJECT,
                P.NAMA_PROJECT,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                IV.DUE_DATE,
                IV.AMOUNT,
                IV.STATUSID,
                ST.NAMA_STATUS,
                IV.DESCRIPTION,
                ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS PAID_AMOUNT,
                IV.AMOUNT - ISNULL((SELECT SUM(PM.AMOUNT) FROM T_PAYMENT PM WHERE PM.INVOICEID = IV.ID), 0) AS OUTSTANDING,
                IV.SYSCREATEUSER AS CREATEUSER,
                IV.SYSCREATEDATE AS CREATEDATE,
                IV.SYSUPDATEUSER AS UPDATEUSER,
                IV.SYSUPDATEDATE AS UPDATEDATE
            FROM T_INVOICE IV
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            LEFT JOIN M_STATUS  ST ON ST.ID = IV.STATUSID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'INVOICE_NO'   => 'IV.INVOICE_NO',
            'KODE_PROJECT' => 'P.KODE',
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'NAMA_STATUS'  => 'ST.NAMA_STATUS',
            'DESCRIPTION'  => 'IV.DESCRIPTION',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY IV.INVOICE_DATE DESC, IV.ID DESC";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $result = DB::select("
            SELECT
                IV.ID,
                IV.PROJECTID,
                P.KODE          AS KODE_PROJECT,
                P.NAMA_PROJECT,
                IV.INVOICE_NO,
                IV.INVOICE_DATE,
                IV.DUE_DATE,
                IV.AMOUNT,
                IV.STATUSID,
                ST.NAMA_STATUS,
                IV.DESCRIPTION
            FROM T_INVOICE IV
            LEFT JOIN M_PROJECT P  ON P.ID  = IV.PROJECTID
            LEFT JOIN M_STATUS  ST ON ST.ID = IV.STATUSID
            WHERE IV.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode(['success' => 'false', 'message' => 'Data tidak ditemukan.']);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'           => $row->ID,
                'PROJECTID'    => $row->PROJECTID,
                'KODE_PROJECT' => $row->KODE_PROJECT,
                'NAMA_PROJECT' => $row->NAMA_PROJECT,
                'INVOICE_NO'   => $row->INVOICE_NO,
                'INVOICE_DATE' => $row->INVOICE_DATE,
                'DUE_DATE'     => $row->DUE_DATE,
                'AMOUNT'       => $row->AMOUNT,
                'STATUSID'     => $row->STATUSID,
                'NAMA_STATUS'  => $row->NAMA_STATUS,
                'DESCRIPTION'  => $row->DESCRIPTION,
            ],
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

    public static function read_status($param)
    {
        $result = DB::select("
            SELECT ID, NAMA_STATUS
            FROM M_STATUS
            WHERE ISACTIVE = 'YES'
            ORDER BY NAMA_STATUS
        ");
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_budget_type($param)
    {
        $PROJECTID = $param['PROJECTID'] ?? 0;
        
        $query = "
            SELECT ID, BUDGET_TYPE, AMOUNT
            FROM T_PROJECT_BUDGET
            WHERE 1=1
        ";
        
        if ($PROJECTID > 0) {
            $query .= " AND PROJECTID = ?";
            $result = DB::select($query, [$PROJECTID]);
        } else {
            $result = DB::select($query);
        }
        
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function proses_insert($param)
    {
        $vdata      = $param['vdata'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @PROJECTID   INT,
            @BUDGETID    INT,
            @INVOICE_NO  VARCHAR(50),
            @INVOICE_DATE DATE,
            @DUE_DATE    DATE,
            @AMOUNT      DECIMAL(18,2),
            @STATUSID    INT,
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @PROJECTID    = PROJECTID,
            @BUDGETID     = BUDGETID,
            @INVOICE_NO   = INVOICE_NO,
            @INVOICE_DATE = INVOICE_DATE,
            @DUE_DATE     = DUE_DATE,
            @AMOUNT       = AMOUNT,
            @STATUSID     = STATUSID,
            @DESCRIPTION  = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTID    INT,
            BUDGETID     INT,
            INVOICE_NO   VARCHAR(50),
            INVOICE_DATE DATE,
            DUE_DATE     DATE,
            AMOUNT       DECIMAL(18,2),
            STATUSID     INT,
            DESCRIPTION  VARCHAR(MAX)
        );

        IF @PROJECTID IS NULL
        BEGIN
            SELECT 'false' AS success, 'Project wajib dipilih.' AS message;
            RETURN;
        END

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        IF EXISTS (SELECT 1 FROM T_INVOICE WHERE INVOICE_NO = @INVOICE_NO)
        BEGIN
            SELECT 'false' AS success, 'Invoice No sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            INSERT INTO T_INVOICE
                (PROJECTID, BUDGETID, INVOICE_NO, INVOICE_DATE, DUE_DATE, AMOUNT, STATUSID, DESCRIPTION, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTID, @BUDGETID, @INVOICE_NO, @INVOICE_DATE, @DUE_DATE, @AMOUNT, @STATUSID, @DESCRIPTION, @VUSERLOGIN, GETDATE());
            COMMIT;
            SELECT 'true' AS success, 'Invoice berhasil disimpan.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $VUSERLOGIN]);
        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata      = $param['vdata'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @ID          INT,
            @PROJECTID   INT,
            @BUDGETID    INT,
            @INVOICE_NO  VARCHAR(50),
            @INVOICE_DATE DATE,
            @DUE_DATE    DATE,
            @AMOUNT      DECIMAL(18,2),
            @STATUSID    INT,
            @DESCRIPTION VARCHAR(MAX);

        SELECT
            @ID           = ID,
            @PROJECTID    = PROJECTID,
            @BUDGETID     = BUDGETID,
            @INVOICE_NO   = INVOICE_NO,
            @INVOICE_DATE = INVOICE_DATE,
            @DUE_DATE     = DUE_DATE,
            @AMOUNT       = AMOUNT,
            @STATUSID     = STATUSID,
            @DESCRIPTION  = DESCRIPTION
        FROM OPENJSON(@VDATA)
        WITH (
            ID           INT,
            PROJECTID    INT,
            BUDGETID     INT,
            INVOICE_NO   VARCHAR(50),
            INVOICE_DATE DATE,
            DUE_DATE     DATE,
            AMOUNT       DECIMAL(18,2),
            STATUSID     INT,
            DESCRIPTION  VARCHAR(MAX)
        );

        IF @AMOUNT IS NULL OR @AMOUNT <= 0
        BEGIN
            SELECT 'false' AS success, 'Amount wajib diisi dan harus lebih dari 0.' AS message;
            RETURN;
        END

        IF EXISTS (SELECT 1 FROM T_INVOICE WHERE INVOICE_NO = @INVOICE_NO AND ID <> @ID)
        BEGIN
            SELECT 'false' AS success, 'Invoice No sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;
            UPDATE T_INVOICE SET
                PROJECTID     = @PROJECTID,
                BUDGETID      = @BUDGETID,
                INVOICE_NO    = @INVOICE_NO,
                INVOICE_DATE  = @INVOICE_DATE,
                DUE_DATE      = @DUE_DATE,
                AMOUNT        = @AMOUNT,
                STATUSID      = @STATUSID,
                DESCRIPTION   = @DESCRIPTION,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Invoice berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['vdata' => $vdata, 'userlogin' => $VUSERLOGIN]);
        return json_encode([$result[0]]);
    }

    public static function proses_delete($param)
    {
        $ID         = $param['ID'];
        $VUSERLOGIN = $param['VUSERLOGIN'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @ID         INT         = :ID;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        BEGIN TRY
            BEGIN TRAN;
            DELETE FROM T_PAYMENT WHERE INVOICEID = @ID;
            DELETE FROM T_INVOICE WHERE ID = @ID;
            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk dihapus.' AS message;
                RETURN;
            END
            COMMIT;
            SELECT 'true' AS success, 'Invoice berhasil dihapus.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['ID' => $ID, 'userlogin' => $VUSERLOGIN]);
        return json_encode([$result[0]]);
    }

    public static function view_pdf($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $ID = $vdata['ID'] ?? null;

        $vrespon = self::read_detail(['ID' => $ID]);
        $hasil   = json_decode($vrespon, true);

        $header = $hasil['vheader'];

        $html = '
        <style>

        </style>
        <div style="float: left; width: 80%">&nbsp;</div>
        <div style="float: left; width: 20%">
        <table  style="border: 2px solid;  width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="height: 80px;">
                    
                    </td>
                </tr>
            </tbody>
        </table>
        </div>

        <div style="width: 100%">
        <div style="float: left; width: 50%">
        <table  style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="padding: 3.5px;width:30%;">Company</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">PT. ASTRA VISTEON INDONESIA</td>
                </tr>
                <tr>
                    <td style="padding: 3.5px;width:30%;">Invoice Date</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">' . date('Y-m-d', strtotime($header['INVOICE_DATE'])) . '</td>
                </tr>
            </tbody>
        </table>
        </div>

        <div style="float: left; width: 5%">&nbsp;</div>
        <div style="float: left; width: 45%">
        <table  style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="padding: 3.5px;width:30%;">Project</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">' . $header['NAMA_PROJECT'] . '</td>
                </tr>
                <tr>
                    <td style="padding: 3.5px;width:30%;">Invoice No</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">' . $header['INVOICE_NO'] . '</td>
                </tr>
            </tbody>
        </table>
        </div>

        <div style="height:10px;"></div>
        <div style="width: 100%">
        <table  style="font-size: 18pt; font-weight:bold; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td style="text-align: center; padding: 3.5px;width:30%;">
                        <u>INVOICE</u>
                    </td>
                </tr>
            </tbody>
        </table>
        </div>
        <div style="height:10px;"></div>

        <!--
        ========================================================================================================
        AREA KOLOM INFO INVOICE ================================================================================
        -->
        <div style="width: 100%">
        <div style="float: left; width: 100%">
        <table  style="font-size: 8pt; border: 2px solid; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Due Date</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . date('Y-m-d', strtotime($header['DUE_DATE'])) . '</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Status</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . ($header['NAMA_STATUS'] ?? '-') . '</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Keterangan</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . ($header['DESCRIPTION'] ?? '') . '</td>
                </tr>
            </tbody>
        </table>
        </div>
        <!--
        ========================================================================================================
        AREA DATA CONTENT (DETAIL INVOICE) =====================================================================
        -->
        <div style="height:20px;"></div>
        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 4%;font-weight:bold;">NO</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 46%;font-weight:bold;">Description</td>
                    <td style="border: 2px solid; text-align: right; padding: 10px;width: 20%;font-weight:bold;">Amount</td>
                </tr>

                <tr>
                    <td style="border: 2px solid; padding: 5px;width: 4%; text-align:right;">1</td>
                    <td style="border: 2px solid; padding: 5px;width: 46%;">' . ($header['DESCRIPTION'] ?? '') . '</td>
                    <td style="border: 2px solid; padding: 5px;width: 20%; text-align:right;">' . number_format((float)$header['AMOUNT'], 2, ',', '.') . '</td>
                </tr>
                <tr>
                    <td colspan="2" style="border: 2px solid; padding: 5px; text-align:right; font-weight:bold;">TOTAL</td>
                    <td style="border: 2px solid; padding: 5px; text-align:right; font-weight:bold;">' . number_format((float)$header['AMOUNT'], 2, ',', '.') . '</td>
                </tr>
            </tbody>
        </table>
        <div style="height:10px;"></div>

        <!--
        ========================================================================================================
        AREA DATA FOOTER=======================================================================================
        -->
        <div style="float: left; width: 100%">
        <div style="height:10px;"></div>

        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Dibuat oleh,<br/>' . ($header['CREATEUSER'] ?? '-') . '</td>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 10px;">Diperiksa oleh,</td>
                    <td colspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Disetujui oleh,</td>
                </tr>
                <tr>
                    <td style="border: 2px solid; text-align: center; padding: 70px;"></td>
                    <td style="border: 2px solid; text-align: center; padding: 70px;"></td>
                </tr>
            </tbody>
        </table>
        <div style="height:10px;"></div>

        ';

        $mpdf = new \Mpdf\Mpdf([
            'mode' => 'c',
            'margin_left' => 10,
            'margin_right' => 10,
            'margin_top' => 5,
            'margin_bottom' => 10,
            'default_font_size' => 10,
            'default_font' => 'helvetica'
        ]);

        $mpdf->AddPage('P');

        // Watermark disesuaikan dengan status invoice
        $watermarkText = strtoupper($header['NAMA_STATUS'] ?? 'INVOICE');
        $mpdf->SetWatermarkText($watermarkText);
        $mpdf->showWatermarkText = true;
        $mpdf->watermark_font = 'DejaVuSansCondensed';
        $mpdf->watermarkTextAlpha = 0.23;

        $mpdf->SetDisplayMode('fullpage');
        $mpdf->WriteHTML($html);

        ob_start();
        $mpdf->Output();
        $pdfData = ob_get_contents();
        ob_end_clean();

        $base64Data = base64_encode($pdfData);

        return json_encode([
            'success' => 'true',
            'pdf' => $base64Data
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
