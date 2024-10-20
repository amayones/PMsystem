<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mrptshortage extends Model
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
            case "download_file":
                return self::download_file($param);
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table('VW_SHORTAGE_PAYMENT AS A')
            ->selectRaw("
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
            A.SHORTAGE_NUMBER,
            A.TERBILANG as TERBILANG_DIF,
            C.TERBILANG,
            A.LAMPIRAN,
            A.PRCURR,
            A.PRREMARK,
            A.PRSTATUS,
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
            A.PRAPPROVAL5_USER,
            A.PRAPPROVAL5_DATE,
            A.PAID_STATUS,
            A.PAID_DATE,
            A.SYSCREATEUSER,
            FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
            A.SYSUPDATEUSER,
            FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
            CASE
                WHEN A.PRAPPROVAL1_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'SHORTAGE'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL1'
                ))
                WHEN A.PRAPPROVAL2_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'SHORTAGE'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL2'
                ))
                WHEN A.PRAPPROVAL3_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'SHORTAGE'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL3'
                ))
                WHEN A.PRAPPROVAL4_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'SHORTAGE'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL4'
                ))
                WHEN A.PRAPPROVAL5_USER = '' THEN CONCAT('Waiting For Approval: ', (
                    SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                    INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                    WHERE VW_APPROVAL.DEPTCODE = A.PRDEPTCODE
                    AND VW_APPROVAL.MODULNAME = 'SHORTAGE'
                    AND VW_APPROVAL.APPROVAL1 = 'PR_APPROVAL5'
                ))
                ELSE 'Approved'
            END AS STDOKUMEN
        ")
            ->leftJoin('CPUSER_DEPARTMENT AS B', function ($join) use ($param) {
                $join->on('A.PRDEPTCODE', '=', 'B.USERDEPT')
                    ->where('B.USERLOGIN', '=', $param['VUSERLOGIN']);
            })
            ->leftJoin('VW_SETTLEMENT AS C', 'A.PRNUMBER', '=', 'C.PRNUMBER')
            ->where('A.PRDEPTCODE', '=', DB::raw('B.USERDEPT'))
            ->where('A.PRSTATUS', '=', 'POSTING');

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
                $query->order_by($val['property'], $val['direction']);
            }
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
        $query = DB::table('SHORTAGE_LOG as A')
            ->select([
                'A.PRID',
                'A.PRNUMBER',
                'A.REMARK',
                'A.CATEGORY',
                'A.SYSCREATEUSER',
                'A.SYSCREATEDATE',
            ]);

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
                $query->order_by($val['property'], $val['direction']);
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
        $SQL = "
        SELECT * FROM SETTLEMENT_DETAIL
        WHERE PRNUMBER = ?
        ";

        $result = DB::select($SQL, [$param['PRNUMBER']]);
        // Periksa jumlah baris hasil query
        return json_encode($result);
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
    // public static function download_file($param)
    // {
    //     $this->load->database();

    //     $arr_field = array(
    //         'SETLE_STATUS' => 'SETLE_STATUS',
    //         'PRNUMBER' => 'PRNUMBER',
    //         'PRDATE' => 'PRDATE',
    //         'SETLE_NUMBER' => 'SETLE_NUMBER',
    //         'SETLE_DATE' => 'SETLE_DATE',
    //         'SHORTAGE_NUMBER' => 'SHORTAGE_NUMBER',
    //         'PRREMARK' => 'PRREMARK',
    //         'PRCURR' => 'PRCURR',
    //         'AMOUNT_PR' => 'AMOUNT_PR',
    //         'AMOUNT_SETLE' => 'AMOUNT_SETLE',
    //         'AMOUNT_DIFF' => 'AMOUNT_DIFF',
    //         'PRPOINVOICE' => 'PRPOINVOICE',
    //         'PRSTATUS' => 'PRSTATUS',
    //         'PRSUPCODE' => 'PRSUPCODE',
    //         'PRSUPNAME' => 'PRSUPNAME',
    //         'STDOKUMEN' => 'STDOKUMEN',
    //         'PAID_STATUS' => 'PAID_STATUS',
    //         'PAID_DATE' => 'PAID_DATE',
    //         'SYSCREATEUSER' => 'SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'SYSCREATEDATE',
    //     );

    //     $this->db->select("
    //     A.SETLE_STATUS,
    //     A.PRNUMBER,
    //     A.PRDATE,
    //     A.SETLE_NUMBER,
    //     A.SETLE_DATE,
    //     A.SHORTAGE_NUMBER,
    //     A.PRREMARK,
    //     A.PRCURR,
    //     A.AMOUNT_PR,
    //     A.AMOUNT_SETLE,
    //     A.AMOUNT_DIFF,
    //     A.PRPOINVOICE,
    //     A.PRSTATUS,
    //     A.PRSUPCODE,
    //     A.PRSUPNAME,
    //     CASE
    //         WHEN A.PRAPPROVAL1_USER ='' THEN CONCAT('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL1'
    //         ))
    //         WHEN A.PRAPPROVAL2_USER ='' THEN CONCAT('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL2'
    //         ))
    //         WHEN A.PRAPPROVAL3_USER ='' THEN CONCAT('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL3'
    //         ))
    //         WHEN A.PRAPPROVAL4_USER ='' THEN CONCAT('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL4'
    //         ))
    //         WHEN A.PRAPPROVAL5_USER ='' THEN CONCAT('Waiting For Approval: ',(
    //         SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //         INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //         WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL5'
    //         ))
    //         ELSE 'Approved'
    //     END as STDOKUMEN,
    //     A.PAID_STATUS,
    //     A.PAID_DATE,
    //     A.SYSCREATEUSER,
    //     FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    //     A.SYSUPDATEUSER,
    //     FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE
    // ", false);

    //     $this->db->from("VW_SHORTAGE_PAYMENT A");
    //     $this->db->join("CPUSER_DEPARTMENT B", "A.PRDEPTCODE = B.USERDEPT AND B.USERLOGIN='" . $param['VUSERLOGIN'] . "'", "left");
    //     $this->db->join("VW_SETTLEMENT C", "A.PRNUMBER = C.PRNUMBER", "left");
    //     $this->db->where("
    //     A.PRDEPTCODE = B.USERDEPT AND
    //     A.PRSTATUS='POSTING'
    // ");

    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $key => $val) {
    //             if (in_array($val['property'], ['SYSCREATEDATE', 'SYSUPDATEDATE'])) {
    //                 $this->db->like("FORMAT(A." . $val['property'] . ", 'yyyy-MM-dd HH:mm:ss')", $val['value']);
    //             } else {
    //                 $this->db->like("UPPER(A." . $val['property'] . ")", strtoupper($val['value']), 'both');
    //             }
    //         }
    //     }

    //     $query = $this->db->get();
    //     $rows = $query->result_array();

    //     // Create Excel file
    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Column headers from the query field names
    //     $header = $query->field_data();

    //     $columnIndex = 1;
    //     foreach ($header as $field) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $field->name);
    //         $columnIndex++;
    //     }

    //     // Fill data starting from the second row
    //     $rowIndex = 2;
    //     foreach ($rows as $row) {
    //         $columnIndex = 1;
    //         foreach ($row as $cell) {
    //             $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //             $worksheet->setCellValue($columnLetter . $rowIndex, $cell);
    //             $columnIndex++;
    //         }
    //         $rowIndex++;
    //     }

    //     // Save the file
    //     $date = new DateTime();
    //     $vfilename = "download_report_by_shortage_payment_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //     $outputFilePath = FCPATH . '../z_download/' . $vfilename;
    //     $writer = new Xlsx($spreadsheet);
    //     $writer->save($outputFilePath);

    //     $hasil = array(
    //         'success' => "true",
    //         'remark' => 'File Download',
    //         'filename' => 'z_download/' . $vfilename
    //     );
    //     return json_encode($hasil);
    // }
}
