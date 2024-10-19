<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class Msettlement extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_history":
                return self::read_history($param);
            case "read_view_approval":
                return self::read_view_approval($param);
            case "read_pending":
                return self::read_pending($param);
            case "read_item":
                return self::read_item($param);
            case "process_data":
                return self::process_data($param);
            case "view_pdf":
                return self::view_pdf($param);
            case "uploadfile":
                return self::uploadfile();
            default:
                return false;
        }
    }
    public static function read_data($param)
    {
        $query = DB::table("VW_SETTLEMENT_TRANSACTION as A")
            ->select("*")
            ->where("A.USERLOGIN",  $param['VUSERLOGIN']);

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
    public static function read_view_approval($param)
    {
        $vdata = json_decode($param['vdata'], true);
        $SQL = DB::select("
        SELECT *
        FROM VW_SETTLEMENT_APPROVAL_DETAIL_GROUP A
        WHERE A.SETLE_NUMBER = '" . $vdata['SETLE_NUMBER'] . "'
        ");

        return json_encode($SQL);
    }
    public static function read_item($param)
    {
        $SQL = DB::select("
        SELECT * FROM SETTLEMENT_DETAIL where
        PRNUMBER = '" . $param['PRNUMBER'] . "'
        ");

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
    public static function read_pending($param)
    {
        $query = DB::table("PAYMENT_REQUEST as A")
            ->select([
                "A.PRNUMBER",
                "A.PRDEPTCODE",
                "A.PRDEPTNAME",
                "A.PRDATE",
                "A.PRSUPDUEDATE",
                "A.PRSUPCODE",
                "A.PRSUPNAME",
                "A.PRPOINVOICE",
                "A.PRPOINVOICE_DATE",
                "A.PRAMOUNT",
                "A.PRCURR",
                "A.PRREMARK",
                DB::raw("'OPEN' as PRSTATUS"),
                "A.PRPOSTING_USER",
                "A.PRPOSTING_DATE",
                "A.PRCANCEL_USER",
                "A.PRCANCEL_DATE"
            ])
            ->leftJoin("CPUSER_DEPARTMENT as C", "A.PRDEPTCODE", "=", "C.USERDEPT")
            ->where("C.USERLOGIN", $param['VUSERLOGIN'])
            ->leftJoin("SETTLEMENT_HEADER as B", "A.PRNUMBER", "=", "B.PRNUMBER")
            ->whereRaw("
            B.PRNUMBER IS NULL AND
            A.PRDEPTCODE = C.USERDEPT AND
            A.PRSTATUS != 'REJECT' AND
            A.PRAPPROVAL1_USER IS NOT NULL AND
            A.PRAPPROVAL2_USER IS NOT NULL AND
            A.PRAPPROVAL3_USER IS NOT NULL AND
            A.PRAPPROVAL4_USER IS NOT NULL AND
            A.PRAPPROVAL5_USER IS NOT NULL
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
                $query->where("A." . $val['property'], $val['value']);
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
        $data = array(
            'TotalRows' => $count,
            'Rows' => $rows
        );
        return json_encode($data);
    }
    public static function generate_html($header, $detail)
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
                        <td colspan="2" style="border: 2px solid; text-align: center; padding: 5px;">Prepared by</td>
                    </tr>

                    <tr>
                    <!--
                    ';
        $PR_APPROVAL4_DATE =  $header['PRAPPROVAL4_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL4_DATE'])) : "";
        $PR_APPROVAL3_DATE =  $header['PRAPPROVAL3_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL3_DATE'])) : "";
        $PR_APPROVAL2_DATE =  $header['PRAPPROVAL2_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL2_DATE'])) : "";
        $PR_APPROVAL1_DATE =  $header['PRAPPROVAL1_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL1_DATE'])) : "";
        $PR_APPROVAL1_TANDA = "";
        $PR_APPROVAL2_TANDA = "";
        $PR_APPROVAL3_TANDA = "";
        $PR_APPROVAL4_TANDA = "";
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

        $html .= '
                    -->
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;' . $PR_APPROVAL4_TANDA . $PR_APPROVAL4_DATE . '</div><br/>' . $header['PRAPPROVAL4_USER'] . '</td>
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;' . $PR_APPROVAL3_TANDA . $PR_APPROVAL3_DATE . '</div><br/>' . $header['PRAPPROVAL3_USER'] . ' </td>
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;' . $PR_APPROVAL2_TANDA . $PR_APPROVAL2_DATE . '</div><br/>' . $header['PRAPPROVAL2_USER'] . '</td>
                        <td style="border: 2px solid; text-align: center; height: 80px; width: 20%;"><div>&nbsp;' . $PR_APPROVAL1_TANDA . $PR_APPROVAL1_DATE . '</div><br/>' . $header['PRAPPROVAL1_USER'] . '</td>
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
    public static function pdf_lebih($param)
    {
        $hasil = Mdok_lebih::generate_html($param);
        return $hasil;
    }
    public static function pdf_kurang($param)
    {
        $hasil = Mdok_kurang::generate_html($param);
        return $hasil;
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
        $html = self::generate_html($header, $detail);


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


        // Tambahkan halaman kedua
        if ($header['SETLE_STATUS'] == 'EXCESS') {
            $html_lebih = self::pdf_lebih($param);
            $mpdf->AddPage('P');
            $mpdf->SetWatermarkText("RECEIPT VOUCHER");
            $mpdf->WriteHTML($html_lebih);
        }
        // Tambahkan halaman kedua
        if ($header['SETLE_STATUS'] == 'SHORTAGE') {
            $html_kurang = self::pdf_kurang($param);
            $mpdf->AddPage('P');
            $mpdf->SetWatermarkText("SHORTAGE PAYMENT");
            $mpdf->WriteHTML($html_kurang);
        }



        // Output PDF ke variabel base64
        ob_start();
        $mpdf->Output();
        $pdfData = ob_get_contents();
        ob_end_clean();

        // Konversi data PDF ke base64
        $base64Data = base64_encode($pdfData);

        $hasil  = [
            'pdf' => $base64Data
        ];
        return json_encode($hasil);
    }
    // public static function uploadfile()
    // {
    //     $this->load->database();
    //     $vjson = $this->input->post(NULL, TRUE);
    //     $vparam = json_decode($vjson['params'], true);
    //     $vdata = $vparam['vdata'];

    //     $config['upload_path']          = FCPATH  . '../document/pdf_files/';
    //     $config['file_name']            = str_replace('.', '', $vdata['PRNUMBER']);;
    //     $config['allowed_types']        = 'pdf';
    //     $config['max_size']             = 20480;
    //     $config['max_width']            = 1024;
    //     $config['overwrite'] = TRUE;
    //     $this->load->library('upload', $config);

    //     $nama_file = $_FILES['file']['name'];
    //     $ext = pathinfo($nama_file, PATHINFO_EXTENSION);

    //     $filepath = $config['upload_path'] . $config['file_name'] . '.' . $ext;
    //     if (file_exists($filepath)) {

    //         unlink($filepath);
    //     }

    //     if (! $this->upload->do_upload('file')) {
    //         $hasil = array(
    //             'success' => 'false',
    //             'message' => $this->upload->display_errors()
    //         );
    //     } else {
    //         $SQL1 = "
    //             update SETTLEMENT_HEADER set LAMPIRAN='" . $config['file_name'] . '.' . $ext . "' where
    //             PRNUMBER='" . $vdata['PRNUMBER'] . "';
    //             update SHORTAGE_HEADER set LAMPIRAN='" . $config['file_name'] . '.' . $ext . "' where
    //             PRNUMBER='" . $vdata['PRNUMBER'] . "';
    //             update RECEIPT_HEADER set LAMPIRAN='" . $config['file_name'] . '.' . $ext . "' where
    //             PRNUMBER='" . $vdata['PRNUMBER'] . "';
    //         ";

    //         $this->db->simple_query($SQL1);
    //         $hasil = array(
    //             'success' => 'true',
    //             'message' => 'upload image success'
    //         );
    //     }

    //     return json_encode($hasil);
    // }
}
