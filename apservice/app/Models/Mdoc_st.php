<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;
use Box\Spout\Writer\Common\Creator\WriterEntityFactory;

class Mdoc_st extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_history":
                return self::read_history($param);
            case "read_item":
                return self::read_item($param);
            case "process_data":
                return self::process_data($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table(DB::raw(
            "
    (
        SELECT
            A.PRID,
            A.PRNUMBER,
            A.PRDEPTCODE,
            A.PRDEPTNAME,
            A.PRDATE,
            A.PRSUPDUEDATE,
            A.PRSUPCODE,
            A.PRSUPNAME,
            A.PRPOINVOICE,
            A.PRPOINVOICE_DATE,
            A.AMOUNT_PR,
            A.AMOUNT_SETLE,
            A.AMOUNT_DIFF,
            A.SETLE_STATUS,
            A.SETLE_DATE,
            A.SETLE_NUMBER,
            A.PRCURR,
            A.PRREMARK,
            A.PRSTATUS,
            A.LAMPIRAN,
            A.PRPOSTING_USER,
            A.PRPOSTING_DATE,
            A.PRCANCEL_USER,
            A.PRCANCEL_DATE,
            A.PRAPPROVAL1_USER,
            A.PRAPPROVAL1_DATE,
            A.PRAPPROVAL2_USER,
            A.PRAPPROVAL2_DATE,
            A.PRAPPROVAL3_USER,
            A.PRAPPROVAL3_DATE,
            A.PRAPPROVAL4_USER,
            A.PRAPPROVAL4_DATE,
            C.PRAPPROVAL1_USER AS C_PRAPPROVAL1_USER,
            C.PRAPPROVAL1_DATE AS C_PRAPPROVAL1_DATE,
            C.PRAPPROVAL2_USER AS C_PRAPPROVAL2_USER,
            C.PRAPPROVAL2_DATE AS C_PRAPPROVAL2_DATE,
            C.PRAPPROVAL3_USER AS C_PRAPPROVAL3_USER,
            C.PRAPPROVAL3_DATE AS C_PRAPPROVAL3_DATE,
            C.PRAPPROVAL4_USER AS C_PRAPPROVAL4_USER,
            C.PRAPPROVAL4_DATE AS C_PRAPPROVAL4_DATE,
            C.PRAPPROVAL5_USER AS C_PRAPPROVAL5_USER,
            C.PRAPPROVAL5_DATE AS C_PRAPPROVAL5_DATE,
            A.SYSCREATEUSER,
            FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
            CASE
                WHEN A.PRSTATUS = 'OPEN' THEN '-'
                WHEN A.PRSTATUS = 'REVISE' THEN '-'
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL5'
                ))
                ELSE 'Approved'
            END as STDOKUMEN
        FROM VW_SETTLEMENT AS A
        LEFT JOIN VW_SHORTAGE_PAYMENT AS C ON A.PRNUMBER = C.PRNUMBER
        INNER JOIN (SELECT DISTINCT USERLOGIN, DEPTCODE FROM VW_APPROVAL WHERE USERLOGIN = '" . $param['VUSERLOGIN'] . "') AS B
            ON A.PRDEPTCODE = B.DEPTCODE
        WHERE A.PRSTATUS = 'POSTING'
    ) AS temp_table
"
        ))
            ->select("*")
            ->distinct();


        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy("A." . $val["property"], $val['direction']);
            }
        } else {
            $query->orderBy("SYSCREATEDATE", "desc");
        }

        $tempdb = clone $query;
        $count = $tempdb->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    public static function read_history($param)
    {
        $vdata = json_decode($param['vdata'], true);

        $query = DB::table("SETTLEMENT_LOG as A")
            ->select([
                "A.PRID",
                "A.PRNUMBER",
                "A.REMARK",
                "A.CATEGORY",
                "A.SYSCREATEUSER",
                "A.SYSCREATEDATE"
            ])
            ->where("A.PRNUMBER", $vdata['PRNUMBER']);

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->where($val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $colname = array('SYSUPDATEDATE', 'SYSCREATEDATE');
                if (in_array($val['property'], $colname)) {
                    $query->like("TO_CHAR(" . $val['property'] . ", 'YYYY-MM-DD HH24:MI:SS')", $val['value']);
                } else {
                    $query->like("UPPER(" . $val['property'] . ")", strtoupper($val['value']), 'both');
                }
            }
        }

        $tempdb = clone $query;
        $count = $tempdb->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $query->orderBy($val['property'], $val['direction']);
            }
        }

        $rows = $query->get();
        $data = [
            'TotalRows' => $count,
            'Rows' => $rows
        ];
        return json_encode($data);
    }
    public static function read_item($param)
    {
        $SQL = DB::select("SELECT * FROM SETTLEMENT_DETAIL where
        PRNUMBER=?", [$param['PRNUMBER']]);
        // Periksa jumlah baris hasil query
        return json_encode($SQL);
    }
    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_SETTLEMENT
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?,
        @VITEM=?
        ";
        $data = [
            $param['VUSERLOGIN'],
            $param['module'],
            $param['vdata'],
            $param['vitem'],
        ];
        $result = DB::select($SQL_CALLSP, $data);

        return json_encode($result);
    }
    public static function pdf_settlement($header, $detail)
    {
        $html = '
            <div style="float: left; width: 80%">&nbsp;</div>
            <div style="float: left; width: 20%">
            <table  style="border: 2px solid;  width: 100%; float: left;">
                <tbody>
                    <tr>
                        <td style="height: 80px;"></td>
                    </tr>
                </tbody>
            </table>
            </div>
        ';

        $html .= '
            <div style="width: 100%">
                <div style="float: left; width: 50%">
                    <table  style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
                        <tbody>
                            <tr>
                                <td style="padding: 3.5px;width:33%;">Company</td>
                                <td style="padding: 3.5px;width:2%;">:</td>
                                <td style="padding: 3.5px;width:65%;">PT. ASTRA VISTEON INDONESIA</td>
                            </tr>
                            <tr>
                                <td style="padding: 3.5px;width:33%;">Settlement Date</td>
                                <td style="padding: 3.5px;width:2%;">:</td>
                                <td style="padding: 3.5px;width:65%;">' . $header['SETLE_DATE'] . '</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div style="float: left; width: 5%">&nbsp;</div>
                <div style="float: left; width: 45%">
                    <table  style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
                    <tbody>
                    <tr>
                        <td style="padding: 3.5px;width:33%;">Business Area</td>
                        <td style="padding: 3.5px;width:2%;">:</td>
                        <td style="padding: 3.5px;width:65%;">' . $header['PRDEPTCODE'] . ' - ' . $header['PRDEPTNAME'] . '</td>
                    </tr>
                    <tr>
                        <td style="padding: 3.5px;width:33%;">Settlement No</td>
                        <td style="padding: 3.5px;width:2%;">:</td>
                        <td style="padding: 3.5px;width:65%;">' . $header['SETLE_NUMBER'] . '</td>
                    </tr>
                    </tbody>
                    </table>
                </div>
            <div>
        ';

        $html .= '
            <div style="height:10px;"></div>
            <div style="width: 100%">
                <table  style="font-size: 18pt; font-weight:bold; border-collapse: collapse; width: 100%;">
                    <tbody>
                        <tr>
                            <td style="text-align: center; padding: 3.5px;width:30%;">
                                <u>ADVANCE SETTLEMENT<u>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div style="height:10px;"></div>
        ';

        $html .= '
            <div style="float: left; width: 100%">
                <table  style="font-size: 8pt; border: 2px solid; width: 100%; float: left;">
                    <tbody>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">For Payment Request No</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRNUMBER'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Payment Request Date</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRDATE'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Vendor Number</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRSUPCODE'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Vendor Name</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRSUPNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">PO/Invoice No</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRPOINVOICE'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Valas</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRCURR'] . '</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div style="height:20px;"></div>
        ';

        $html .= '
            <table style="font-size: 7pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 4%;font-weight:bold;">NO</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 10%;font-weight:bold;">G/L Accounts</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 23%;font-weight:bold;">G/L Description</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 12%;font-weight:bold;">Cost Center</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 36%;font-weight:bold;">Description</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 15%;font-weight:bold;">Amount</td>
                </tr>

                ';
        $nocount = 1;

        foreach ($detail as $item) {

            $html .= '

                        <tr>
                            <td style="border: 2px solid; padding: 5px;width: 4%; text-align:right;">' . $nocount . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 10%;">' . $item['GL_ACCOUNT'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 23%;">' . $item['GL_DESCRIPTION'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 12%;">' . $item['CC_NO'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 36%;">' . $item['ITEM_DESCRIPTION'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 15%; text-align: right;">' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                        </tr>

                        ';
            $nocount++;
        }

        $html .= '

                <tr>
                    <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">Total Actual Expense</td>
                    <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['AMOUNT_SETLE'], 2, ',', '.') . '</td>
                </tr>
                <tr>
                    <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">Total Advance Payment</td>
                    <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['AMOUNT_PR'], 2, ',', '.') . '</td>
                </tr>
                <tr>
                    <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">Difference</td>
                    <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['AMOUNT_DIFF'], 2, ',', '.') . '</td>
                </tr>
            </tbody>
            </table>
            <div style="height:20px;"></div>
        ';
        $html .= '
            <div>
                <table style="font-size: 8pt; border: 2px solid; width: 100%;">
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Amount</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRCURR'] . ' ' . number_format($header['AMOUNT_SETLE'], 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Says</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['TERBILANG'] . '</td>
                        </tr>
                        <tr>
                            <td style="font-weight:bold; padding: 3.5px;width:25%;">Transaction Description</td>
                            <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                            <td style="padding: 3.5px;width:70%;">' . $header['PRREMARK'] . '</td>
                        </tr>
                </table>
            </div>
            <div style="height:10px;"></div>
        ';
        $html .= '
            <div style="float: left; width: 40%">&nbsp;</div>
            <div style="float: left; width: 60%">
            <table style="font-size: 8pt; border-collapse: collapse; width: 100%; float: center;">
                <tbody>
                    <tr>
                        <td style="border: 2px solid; text-align: center; padding: 5px;">Approved by</td>
                        <td style="border: 2px solid; text-align: center; padding: 5px;">Checked by</td>
                        <td style="border: 2px solid; text-align: center; padding: 5px;">Prepared by</td>
                    </tr>

                    <tr>
                    <!--
                    ';
        $PR_APPROVAL3_DATE =  $header['PRAPPROVAL3_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL3_DATE'])) : "";
        $PR_APPROVAL2_DATE =  $header['PRAPPROVAL2_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL2_DATE'])) : "";
        $PR_APPROVAL1_DATE =  $header['PRAPPROVAL1_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL1_DATE'])) : "";

        $html .= '
                    -->
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;</div><br/><br/>FA Div. Head</td>
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;</div><br/><br/>Accounting</td>
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;</div><br/><br/>User Dept. Head</td>
                    </tr>

                </tbody>
            </table>
            </div>
            <div style="height:10px;"></div>
        ';

        $html .= '
            <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
                <tbody>
                    <tr>
                        <td>
                            Remark :
                            <ol>
                                <li>Filled with the last ten digits of related payment request barcode number.</li>
                                <li>Please write down Document Refference to be settled.</li>
                                <li>Please write down PO Number / Invoice Number and PO Item completely.</li>
                                <li>Every signing person must write down his / her full name in the grey box.</li>
                                <li>According to current policy applied.</li>
                            </ol>
                        </td>
                    </tr>
                </tbody>
            </table>

        ';

        return $html;
    }
    public static function view_pdf($param)
    {
        $vrequest = [
            'VUSERLOGIN' =>  $param['VUSERLOGIN'],
            'module' => 'show_data',
            'vdata' =>  $param['vdata'],
            'vitem' =>  '{}'
        ];
        $vrespon = self::process_data($vrequest);
        $hasil = json_decode($vrespon, true)[0];


        $vheader = json_decode($hasil['vheader'], true);
        $header = $vheader[0];
        $detail = json_decode($hasil['vdetail'], true);


        //generate pdf settlement
        $html = self::pdf_settlement($header, $detail);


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
        // Menambahkan teks watermark
        $mpdf->showWatermarkText = true;
        $mpdf->watermark_font = 'DejaVuSansCondensed';
        $mpdf->watermarkTextAlpha = 0.15;
        $mpdf->SetWatermarkText("SETTLEMENT");
        // Mengatur mode tampilan PDF ke 'fullpage'
        $mpdf->SetDisplayMode('fullpage');

        $mpdf->WriteHTML($html);

        /**
            // Tambahkan halaman kedua
            if($header['SETLE_STATUS']=='LEBIH'){
                $mpdf->AddPage('P');
                $mpdf->SetWatermarkText("RECEIPT VOUCHER");
                $mpdf->WriteHTML($html_lebih);
            }
            // Tambahkan halaman kedua
            if($header['SETLE_STATUS']=='KURANG'){
                $mpdf->AddPage('P');
                $mpdf->SetWatermarkText("PAYMENT REQUEST");
                $mpdf->WriteHTML($html_kurang);
            }

         */



        // Output PDF ke variabel base64
        ob_start();
        $mpdf->Output();
        $pdfData = ob_get_contents();
        ob_end_clean();

        // Konversi data PDF ke base64
        $base64Data = base64_encode($pdfData);

        $hasil  = array(
            'pdf' => $base64Data
        );
        return json_encode($hasil);
    }
    public static function download_file($param)
    {
        $query = DB::table(DB::raw(
            "
    (
        SELECT
            A.PRNUMBER,
            A.PRDEPTCODE,
            A.PRDEPTNAME,
            A.PRDATE,
            A.PRSUPDUEDATE,
            A.PRSUPCODE,
            A.PRSUPNAME,
            A.PRPOINVOICE,
            A.PRPOINVOICE_DATE,
            A.AMOUNT_PR,
            A.AMOUNT_SETLE,
            A.AMOUNT_DIFF,
            A.SETLE_STATUS,
            A.SETLE_DATE,
            A.SETLE_NUMBER,
            A.PRCURR,
            A.PRREMARK,
            A.PRSTATUS,
            A.LAMPIRAN,
            A.PRPOSTING_USER,
            A.PRPOSTING_DATE,
            A.PRCANCEL_USER,
            A.PRCANCEL_DATE,
            A.PRAPPROVAL1_USER,
            A.PRAPPROVAL1_DATE,
            A.PRAPPROVAL2_USER,
            A.PRAPPROVAL2_DATE,
            A.PRAPPROVAL3_USER,
            A.PRAPPROVAL3_DATE,
            A.PRAPPROVAL4_USER,
            A.PRAPPROVAL4_DATE,
            C.PRAPPROVAL1_USER AS C_PRAPPROVAL1_USER,
            C.PRAPPROVAL1_DATE AS C_PRAPPROVAL1_DATE,
            C.PRAPPROVAL2_USER AS C_PRAPPROVAL2_USER,
            C.PRAPPROVAL2_DATE AS C_PRAPPROVAL2_DATE,
            C.PRAPPROVAL3_USER AS C_PRAPPROVAL3_USER,
            C.PRAPPROVAL3_DATE AS C_PRAPPROVAL3_DATE,
            C.PRAPPROVAL4_USER AS C_PRAPPROVAL4_USER,
            C.PRAPPROVAL4_DATE AS C_PRAPPROVAL4_DATE,
            C.PRAPPROVAL5_USER AS C_PRAPPROVAL5_USER,
            C.PRAPPROVAL5_DATE AS C_PRAPPROVAL5_DATE,
            A.SYSCREATEUSER,
            FORMAT(A.SYSCREATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE, 'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
            CASE
                WHEN A.PRSTATUS = 'OPEN' THEN '-'
                WHEN A.PRSTATUS = 'REVISE' THEN '-'
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.SETLE_STATUS != 'SHORTAGE' AND A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SETTLEMENT' AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.SETLE_STATUS = 'SHORTAGE' AND C.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE AND MODULNAME = 'SHORTAGE' AND APPROVAL1 = 'PR_APPROVAL5'
                ))
                ELSE 'Approved'
            END as STDOKUMEN
        FROM VW_SETTLEMENT AS A
        LEFT JOIN VW_SHORTAGE_PAYMENT AS C ON A.PRNUMBER = C.PRNUMBER
        INNER JOIN (SELECT DISTINCT USERLOGIN, DEPTCODE FROM VW_APPROVAL WHERE USERLOGIN = '" . $param['VUSERLOGIN'] . "') AS B
            ON A.PRDEPTCODE = B.DEPTCODE
        WHERE A.PRSTATUS = 'POSTING'
    ) AS temp_table
"
        ))
            ->select("*")
            ->distinct();


        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
            }
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
                $query->orderBy($val["property"], $val['direction']);
            }
        } else {
            $query->orderBy("SYSCREATEDATE", "asc");
        }

        $dateTime = new \DateTime();
        $vfilename = 'download_settement_documents_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
        $directoryPath = base_path('z_download');

        if (!is_dir($directoryPath)) {
            mkdir($directoryPath, 0775, true);
        }

        $filepath = $directoryPath . '/' . $vfilename;

        $rows = $query->get()->toArray();
        if (!$rows) {
            $hasil = [
                'success' => "false",
                'message' => 'Data to download empty',
            ];

            return json_encode($hasil);
        }

        $writer = WriterEntityFactory::createXLSXWriter();
        $writer->openToFile($filepath);

        $header = array_keys((array)$rows[0] ?? []);
        $headerRow = WriterEntityFactory::createRowFromArray($header);
        $writer->addRow($headerRow);

        foreach ($rows as $row) {
            $dataRow = WriterEntityFactory::createRowFromArray((array)$row);
            $writer->addRow($dataRow);
        }

        $writer->close();

        $hasil = [
            'success' => "true",
            'remark' => 'File Download',
            'filename' => 'apservice/z_download/' . $vfilename
        ];

        return json_encode($hasil);
    }
}
