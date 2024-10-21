<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;

class Mpettycash extends Model
{

    public static function read(array $param)
    {
        switch ($param['method']) {
            case 'read_data':
                return self::read_data($param);
            case "read_history":
                return self::read_history($param);
            case "read_view_approval":
                return self::read_view_approval($param);
            case "read_item":
                return self::read_item($param);
            case "process_data":
                return self::process_data($param);
            case "uploadfile":
                return self::uploadfile($param);
            case "read_department":
                return self::read_department($param);
            default:
                return json_encode([
                    'success' => 'false',
                    'message' => 'Method ' . $param['method'] . ' tidak ada'
                ]);
        }
    }

    // Fungsi login
    public static function read_data($param)
    {
        $query = DB::table('VW_PAYMENT_REQUEST as A')
            ->selectRaw("
                PRID,
                PRNUMBER,
                PRDEPTCODE,
                PRDEPTNAME,
                PRDATE,
                PRSUPDUEDATE,
                PRSUPCODE,
                PRSUPNAME,
                PRPOINVOICE,
                PRPOINVOICE_DATE,
                PRAMOUNT,
                PRCURR,
                PRREMARK,
                PRSTATUS,
                PRPOSTING_USER,
                PRPOSTING_DATE,
                PRCANCEL_USER,
                PRCANCEL_DATE,
                PRAPPROVAL1_USER,
                PRAPPROVAL1_DATE,
                PRAPPROVAL2_USER,
                PRAPPROVAL2_DATE,
                PRAPPROVAL3_USER,
                PRAPPROVAL3_DATE,
                PRAPPROVAL4_USER,
                PRAPPROVAL4_DATE,
                PRAPPROVAL5_USER,
                PRAPPROVAL5_DATE,
                A.SYSCREATEUSER,
                FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
                A.SYSUPDATEUSER,
                FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE,
                CASE
                    WHEN A.PRSTATUS='OPEN' THEN '-'
                    WHEN A.PRSTATUS='REVISE' THEN '-'
                    WHEN A.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL1'
                    ))
                    WHEN A.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL2'
                    ))
                    WHEN A.PRAPPROVAL3_USER ='' THEN concat('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL3'
                    ))
                    WHEN A.PRAPPROVAL4_USER ='' THEN concat('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL4'
                    ))
                    WHEN A.PRAPPROVAL5_USER ='' THEN concat('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='PR' AND APPROVAL1='PR_APPROVAL5'
                    ))
                    ELSE 'Approved'
                END as STDOKUMEN
            ")
            ->leftJoin('CPUSER_DEPARTMENT as B', function ($join) use ($param) {
                $join->on('A.PRDEPTCODE', '=', 'B.USERDEPT')
                    ->where('B.USERLOGIN', '=', $param['VUSERLOGIN']);
            })
            ->whereRaw("
                A.PRDEPTCODE = B.USERDEPT AND
                A.PRSTATUS != 'REJECT'
            ");

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
            }
        }

        $count = $query->count();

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
        return json_encode([
            'TotalRows' => $count,
            'Rows' => $rows
        ]);
    }

    public static function read_department($param)
    {
        $SQL = DB::select("
            SELECT
                A.USERLOGIN,
                A.USERDEPT,
                B.DEFNAME as DEPTNAME
            FROM
                CPUSER_DEPARTMENT A
            LEFT JOIN
                CPMATRIX B ON B.DEFMODULE='MDEPARTMENT' AND B.DEFCODE=A.USERDEPT
            WHERE
                A.USERLOGIN='" . $param['VUSERLOGIN'] . "'

        ");
        return json_encode($SQL);
    }

    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_PAYMENTREQUEST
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

    public static function read_history($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $query = DB::table("PAYMENT_REQUEST_LOG as A")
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
        $sql = DB::select("SELECT * FROM PAYMENT_REQUEST_DETAIL where
        PRNUMBER=?", [$param['PRNUMBER']]);

        // Periksa jumlah baris hasil query
        return json_encode($sql);
    }

    public static function read_view_approval($param)
    {
        $vdata = json_decode($param['vdata'], true);

        $sql = DB::select("SELECT * FROM VW_PAYMENT_REQUEST_APPROVAL_DETAIL as A where
        A.PRNUMBER=?", [$vdata['PRNUMBER']]);

        // Periksa jumlah baris hasil query
        return json_encode($sql);
    }

    public static function send_mail($vrespon)
    {
        $hasil = $vrespon[0];

        if ($hasil['success'] == "true") {
            $tdkMail = new \Tdkmail();
            $tdkMail->TdksendEmail("hoirul.ahmad@gmail.com", "Approval Payment Request", "Please Approve");
        }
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


        $html = '
        <style>

        </style>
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
                    <td style="padding: 3.5px;width:30%;">Request Date</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">' . $header['PRDATE'] . '</td>
                </tr>
            </tbody>
        </table>
        </div>

        <div style="float: left; width: 5%">&nbsp;</div>
        <div style="float: left; width: 45%">
        <table  style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="padding: 3.5px;width:35%;">Business Area</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:60%;">' . $header['PRDEPTCODE'] . ' - ' . $header['PRDEPTNAME'] . '</td>
                </tr>
                <tr>
                    <td style="padding: 3.5px;width:30%;">PR Number</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">' . $header['PRNUMBER'] . '</td>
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
                        <u>PAYMENT REQUEST<u>
                    </td>
                </tr>
            </tbody>
        </table>
        </div>
        <div style="height:10px;"></div>

        <!--
        ========================================================================================================
        AREA KOLOM PR =======================================================================================
        -->
        <div style="width: 100%">
        <div style="float: left; width: 100%">
        <table  style="font-size: 8pt; border: 2px solid; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Paid To/Vendor No</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . $header['PRSUPCODE'] . '</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Vendor Name</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . $header['PRSUPNAME'] . '</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Due Date</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . $header['PRSUPDUEDATE'] . '</td>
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
        <!--
        ========================================================================================================
        AREA DATA CONTENT=======================================================================================
        -->
        <div style="height:20px;"></div>
        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 4%;font-weight:bold;">NO</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 10%;font-weight:bold;">G/L Account</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 25%;font-weight:bold;">G/L Description</td>
                    <td style="border: 2px solid; text-align: center; padding: 10px;width: 10%;font-weight:bold;">Cost Center</td>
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
                            <td style="border: 2px solid; padding: 5px;width: 25%;">' . $item['GL_DESCRIPTION'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 10%;">' . $item['CC_NO'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 36%;">' . $item['ITEM_DESCRIPTION'] . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 15%; text-align: right;">' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                        </tr>

                        ';
            $nocount++;
        }

        $html .= '

                <tr>
                    <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">TOTAL</td>
                    <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['PRAMOUNT'], 2, ',', '.') . '</td>
                </tr>
            </tbody>
        </table>
        <div style="height:10px;"></div>

        <!--
        ========================================================================================================
        AREA DATA FOOTER=======================================================================================
        -->
        <div style="float: left; width: 100%">
        <table  style="font-size: 8pt; border: 2px solid; width: 100%; float: left;">
            <tbody>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Amount</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">' . $header['PRCURR'] . ' '  . number_format($header['PRAMOUNT'], 2, ',', '.') . '</td>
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
            </tbody>
        </table>
        <div style="height:10px;"></div>

        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Received by</td>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 10px;">Payment Approved by</td>
                    <td colspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Approved by</td>
                    <td style="border: 2px solid; text-align: center; padding: 5px;">Checked by</td>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 10px;">Cashier</td>
                    <td colspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Requested by</td>
                </tr>
                <tr>
                    <td colspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Direksi</td>
                    <td style="border: 2px solid; text-align: center; padding: 5px;">Div Head Fin</td>
                    <td style="border: 2px solid; text-align: center; padding: 5px; width">Dept Head User</td>
                    <td style="border: 2px solid; text-align: center; padding: 5px; width">Section</td>
                </tr>

                <tr>
                <!--
                ';
        $PR_APPROVAL5_DATE =  $header['PRAPPROVAL5_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL5_DATE'])) : "";
        $PR_APPROVAL4_DATE =  $header['PRAPPROVAL4_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL4_DATE'])) : "";
        $PR_APPROVAL3_DATE =  $header['PRAPPROVAL3_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL3_DATE'])) : "";
        $PR_APPROVAL2_DATE =  $header['PRAPPROVAL2_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL2_DATE'])) : "";
        $PR_APPROVAL1_DATE =  $header['PRAPPROVAL1_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL1_DATE'])) : "";
        $PR_APPROVAL1_TANDA = "";
        $PR_APPROVAL2_TANDA = "";
        $PR_APPROVAL3_TANDA = "";
        $PR_APPROVAL4_TANDA = "";
        $PR_APPROVAL5_TANDA = "";
        if ($PR_APPROVAL1_DATE !== "") {
            $PR_APPROVAL1_TANDA = "Approved <br />";
        }
        if ($PR_APPROVAL2_DATE !== "") {
            $PR_APPROVAL2_TANDA = "Approved <br />";
        }
        if ($PR_APPROVAL3_DATE !== "") {
            $PR_APPROVAL3_TANDA = "Approved <br />";
        }
        if ($PR_APPROVAL4_DATE !== "") {
            $PR_APPROVAL4_TANDA = "Approved <br />";
        }
        if ($PR_APPROVAL5_DATE !== "") {
            $PR_APPROVAL5_TANDA = "Approved <br />";
        }

        $html .= '
                -->
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;</div><br/><br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;</div><br/>Herry Bachrudin<br/>SSC - FA Lead</td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;</div><br/><br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 13%;"><div>&nbsp;' . $PR_APPROVAL5_TANDA . $PR_APPROVAL5_DATE . '</div><br/>' . $header['PRAPPROVAL5_USER'] . '<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;' . $PR_APPROVAL4_TANDA . $PR_APPROVAL4_DATE . '</div><br/>' . $header['PRAPPROVAL4_USER'] . '<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;' . $PR_APPROVAL3_TANDA . $PR_APPROVAL3_DATE . '</div><br/>' . $header['PRAPPROVAL3_USER'] . '<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;' . $PR_APPROVAL2_TANDA . $PR_APPROVAL2_DATE . '</div><br/>' . $header['PRAPPROVAL2_USER'] . '<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 12%;"><div>&nbsp;' . $PR_APPROVAL1_TANDA . $PR_APPROVAL1_DATE . '</div><br/>' . $header['PRAPPROVAL1_USER'] . '<br/></td>
                </tr>

            </tbody>
        </table>
        <div style="height:10px;"></div>

        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td>
                        Remark :
                        <ol>
                            <li>Leave Vendor Number and Vendor Name blank if "Overbooking (Pemindahbukuan)" is checked.</li>
                            <li>Please write down PO Number / Invoice Number and PO Item completely.</li>
                            <li>Every signing person must write down his / her full name in the grey box.</li>
                            <li>Leave blank if payment made by transfer.</li>
                            <li>According to current policy applied.</li>
                        </ol>
                    </td>
                </tr>
            </tbody>
        </table>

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
        // Menambahkan teks watermark
        $mpdf->SetWatermarkText("PAYMENT REQUEST");
        $mpdf->showWatermarkText = true;
        $mpdf->watermark_font = 'DejaVuSansCondensed';
        $mpdf->watermarkTextAlpha = 0.23;

        // Mengatur mode tampilan PDF ke 'fullpage'
        $mpdf->SetDisplayMode('fullpage');

        $mpdf->WriteHTML($html);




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

    public function uploadFile($param)
    {
        $vparam = json_decode($param, true);
        $vdata = $vparam['vdata'];

        $file = $vparam['file'];

        if (!$file || $file->getClientOriginalExtension() !== 'pdf') {
            return response()->json([
                'success' => 'false',
                'message' => 'Invalid file type or no file uploaded.'
            ]);
        }

        $fileName = str_replace('.', '', $vdata['PRNUMBER']) . '.' . $file->getClientOriginalExtension();
        $filePath = 'document/pdf_files/' . $fileName;

        // Check if the file already exists
        if (Storage::exists($filePath)) {
            Storage::delete($filePath);
        }

        // Store the file
        $file->storeAs('document/pdf_files', $fileName);

        // Update the database
        DB::table('PAYMENT_REQUEST')
        ->where('PRNUMBER', $vdata['PRNUMBER'])
        ->update(['LAMPIRAN' => $fileName]);

        return response()->json([
            'success' => 'true',
            'message' => 'Upload successful'
        ]);
    }
}
