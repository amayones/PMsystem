<?php
namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;
class Mdok_kurang extends Model{
    public static function read($param){
        switch ($param["method"]) {
            case "read_data":
                return $this->read_data($param);
                break;
            case "read_setle":
                return $this->read_setle($param);
                break;
            case "read_pending":
                return $this->read_pending($param);
                break;
            case "read_item":
                return $this->read_item($param);
                break;
            case "read_item_pr":
                return $this->read_item_pr($param);
                break;
            case "process_data":
                return $this->process_data($param);
                break;
            case "uploadfile":
                return $this->uploadfile($param);
                break;
            default:
                return false;
        }
    }
    public static function read_data($param){
        $this->load->database();
        $this->db->select("
           *
            ", false);
        $this->db->from("SHORTAGE_HEADER ");
        // $this->db->join("CPUSER_DEPARTMENT B","A.PRDEPTCODE = B.USERDEPT AND B.USERLOGIN='" . $param['VUSERLOGIN'] . "' ","left");
        // $this->db->where("
        // A.PRDEPTCODE =B.USERDEPT AND
        // A.PRSTATUS!='REJECT'
        // ");


        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $this->db->where($val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $colname = array('SYSUPDATEDATE', 'SYSCREATEDATE');
                if (in_array($val['property'], $colname)) {
                    $this->db->like("TO_CHAR(" . $val['property'] . ", 'YYYY-MM-DD HH24:MI:SS')", $val['value']);
                } else {
                    $this->db->like("UPPER(" . $val['property'] . ")", strtoupper($val['value']), 'both');
                }
            }
        }

        $tempdb = clone $this->db;
        $count = $tempdb->count_all_results();

        if (array_key_exists('limit', $param)) {
            $this->db->limit($param['limit'], $param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $this->db->order_by($val['property'], $val['direction']);
            }
        }

        $query = $this->db->get();
        $rows = $query->result_array();
        $data = array(
            'TotalRows' => $count,
            'Rows' => $rows
        );
        return json_encode($data);
    }
    public static function read_setle($param) {
        $this->load->database();
        $SQL = "
        SELECT
        *
        FROM
        SETTLEMENT_DETAIL
        where
        PRNUMBER = '".$param['PRNUMBER']."'
        ";

        $result = $this->db->query($SQL);
        // Periksa jumlah baris hasil query
        $data = $result->result_array();
        return json_encode($data);
    }
    public static function read_item($param){
        $this->load->database();
        $SQL = "
        SELECT
        *
        FROM SHORTAGE_DETAIL where
        PRNUMBER = '".$param['PRNUMBER']."'
        ";

        $result = $this->db->query($SQL);
        // Periksa jumlah baris hasil query
        $data = $result->result_array();
        return json_encode($data);
    }
    public static function read_item_pr($param){
        $this->load->database();
        $SQL = "
        SELECT
        *
        FROM PAYMENT_REQUEST_DETAIL where
        PRNUMBER = '".$param['PRNUMBER']."'
        ";

        $result = $this->db->query($SQL);
        // Periksa jumlah baris hasil query
        $data = $result->result_array();
        return json_encode($data);
    }
    public static function process_data($param){
        $this->load->database();
        $SQL_CALLSP = "EXEC SP_PROCESS_SHORTAGEPAYMENT
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?,
        @VITEM=?
        ";
        $data = array(
            '@VUSERLOGIN' =>  $param['VUSERLOGIN'],
            '@VMODULE' =>  $param['module'],
            '@VDATA' =>  $param['vdata'],
            '@VITEM' =>  $param['vitem'],
        );
        $result = $this->db->query($SQL_CALLSP, $data);
        $rows = $result->result_array();

        return json_encode($rows);
    }
    public static function read_pending($param){
        $this->load->database();
        $this->db->select("
            A.PRNUMBER,
            A.PRDEPTCODE,
            A.PRDEPTNAME,
            A.PRDATE,
            A.PRSUPDUEDATE,
            A.PRSUPCODE,
            A.PRSUPNAME,
            A.PRPOINVOICE,
            A.PRPOINVOICE_DATE,
            A.PRAMOUNT,
            A.PRCURR,
            A.PRREMARK,
            'OPEN' as PRSTATUS,
            A.PRPOSTING_USER,
            A.PRPOSTING_DATE,
            A.PRCANCEL_USER,
            A.PRCANCEL_DATE

            ", false);
        $this->db->from("PAYMENT_REQUEST A");
        $this->db->join("CPUSER_DEPARTMENT C ","A.PRDEPTCODE = C.USERDEPT AND C.USERLOGIN='".$param['VUSERLOGIN']."' ","left");
        $this->db->join("SETTLEMENT_HEADER B ","A.PRNUMBER = B.PRNUMBER","left");
        $this->db->where("
        B.PRNUMBER IS NULL AND
        A.PRDEPTCODE = C.USERDEPT AND
        A.PRSTATUS!='REJECT' AND
        A.PRAPPROVAL1_USER is NOT NULL AND
        A.PRAPPROVAL2_USER is NOT NULL AND
        A.PRAPPROVAL3_USER is NOT NULL AND
        A.PRAPPROVAL4_USER is NOT NULL AND
        A.PRAPPROVAL5_USER is NOT NULL
        ");


        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $key => $val) {
                $this->db->where($val['property'], $val['value']);
            }
        }
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $this->db->where("A.".$val['property'], $val['value']);
            }
        }

        $tempdb = clone $this->db;
        $count = $tempdb->count_all_results();

        if (array_key_exists('limit', $param)) {
            $this->db->limit($param['limit'], $param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $key => $val) {
                $this->db->order_by($val['property'], $val['direction']);
            }
        }

        $query = $this->db->get();
        $rows = $query->result_array();
        $data = array(
            'TotalRows' => $count,
            'Rows' => $rows
        );
        return json_encode($data);
    }
    public static function generate_html($param){
        $vrequest = array(
            'VUSERLOGIN' =>  $param['VUSERLOGIN'],
            'module' => 'show_data',
            'vdata' =>  $param['vdata'],
            'vitem' =>  '{}'
        );
        $vrespon = $this->process_data($vrequest);
        $hasil = json_decode($vrespon,true)[0];


        $vheader = json_decode($hasil['vheader'],true);
        $header = $vheader[0];
        $detail =json_decode( $hasil['vdetail'],true);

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
                    <td style="padding: 3.5px;width:65%;">'.$header['PRDATE'].'</td>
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
                    <td style="padding: 3.5px;width:60%;">'.$header['PRDEPTCODE']. ' - ' . $header['PRDEPTNAME'] . '</td>
                </tr>
                <tr>
                    <td style="padding: 3.5px;width:30%;">PR Number</td>
                    <td style="padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:65%;">'.$header['PRNUMBER'].'</td>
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
                    <td style="padding: 3.5px;width:70%;">'.$header['PRSUPCODE'].'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Vendor Name</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['PRSUPNAME'].'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Due Date</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['PRSUPDUEDATE'].'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">PO/Invoice No</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['PRPOINVOICE'].'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Valas</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['PRCURR'].'</td>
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

                    foreach ($detail as $item){

                        $html.='

                        <tr>
                            <td style="border: 2px solid; padding: 5px;width: 4%; text-align:right;">' . $nocount . '</td>
                            <td style="border: 2px solid; padding: 5px;width: 10%;">'.$item['GL_ACCOUNT'].'</td>
                            <td style="border: 2px solid; padding: 5px;width: 25%;">'.$item['GL_DESCRIPTION'].'</td>
                            <td style="border: 2px solid; padding: 5px;width: 10%;">'.$item['CC_NO'].'</td>
                            <td style="border: 2px solid; padding: 5px;width: 36%;">'.$item['ITEM_DESCRIPTION'].'</td>
                            <td style="border: 2px solid; padding: 5px;width: 15%; text-align: right;">'.number_format($item['CURR_AMOUNT'],2,',','.').'</td>
                        </tr>

                        ';
                        $nocount++;
                    }

                $html .='

                <tr>
                    <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">TOTAL</td>
                    <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">'.number_format($item['CURR_AMOUNT'] ,2,',','.').'</td>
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
                    <td style="padding: 3.5px;width:70%;">'. $header['PRCURR'] .' '  .number_format($item['CURR_AMOUNT'] ,2,',','.').'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Says</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['TERBILANG'].'</td>
                </tr>
                <tr>
                    <td style="font-weight:bold; padding: 3.5px;width:25%;">Transaction Description</td>
                    <td style="font-weight:bold; padding: 3.5px;width:5%;">:</td>
                    <td style="padding: 3.5px;width:70%;">'.$header['PRREMARK'].'</td>
                </tr>
            </tbody>
        </table>
        <div style="height:10px;"></div>

        <table style="font-size: 8pt; border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td rowspan="2" style="border: 2px solid; text-align: center; padding: 10px;">Received by</td>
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
                $PR_APPROVAL6_DATE =  $header['PRAPPROVAL6_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL6_DATE'])) : "";
                $PR_APPROVAL5_DATE =  $header['PRAPPROVAL5_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL5_DATE'])) : "";
                $PR_APPROVAL4_DATE =  $header['PRAPPROVAL4_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL4_DATE'])) : "";
                $PR_APPROVAL3_DATE =  $header['PRAPPROVAL3_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL3_DATE'])) : "";
                $PR_APPROVAL2_DATE =  $header['PRAPPROVAL2_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL2_DATE'])) : "";
                $PR_APPROVAL1_DATE =  $header['PRAPPROVAL1_DATE'] !== '1900-01-01T00:00:00' ? date('Y-m-d', strtotime($header['PRAPPROVAL1_DATE'])) : "";
                    $PR_APPROVAL1_TANDA ="";
                    $PR_APPROVAL2_TANDA ="";
                    $PR_APPROVAL3_TANDA ="";
                    $PR_APPROVAL4_TANDA ="";
                    $PR_APPROVAL5_TANDA ="";
                    $PR_APPROVAL6_TANDA ="";
                    if($PR_APPROVAL1_DATE!==""){
                        $PR_APPROVAL1_TANDA="Approved <br />";
                    }
                    if($PR_APPROVAL2_DATE!==""){
                        $PR_APPROVAL2_TANDA="Approved <br />";
                    }
                    if($PR_APPROVAL3_DATE!==""){
                        $PR_APPROVAL3_TANDA="Approved <br />";
                    }
                    if($PR_APPROVAL4_DATE!==""){
                        $PR_APPROVAL4_TANDA="Approved <br />";
                    }
                    if($PR_APPROVAL5_DATE!==""){
                        $PR_APPROVAL5_TANDA="Approved <br />";
                    }
                    if($PR_APPROVAL6_DATE!==""){
                        $PR_APPROVAL6_TANDA="Approved <br />";
                    }

                $html .='
                -->
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 14%;"><div>&nbsp;</div><br/><br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 14%;"><div>&nbsp;</div><br/>Herry Bachrudin<br/>SSC - FA Lead</td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 15%;"><div>&nbsp;'.$PR_APPROVAL6_TANDA . $PR_APPROVAL6_DATE.'</div><br/>'.$header['PRAPPROVAL6_USER'].'<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 15%;"><div>&nbsp;'.$PR_APPROVAL5_TANDA . $PR_APPROVAL5_DATE.'</div><br/>'.$header['PRAPPROVAL5_USER'].'<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 15%;"><div>&nbsp;'.$PR_APPROVAL4_TANDA . $PR_APPROVAL4_DATE.'</div><br/>'.$header['PRAPPROVAL4_USER'].'<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 14%;"><div>&nbsp;'.$PR_APPROVAL3_TANDA . $PR_APPROVAL3_DATE.'</div><br/>'.$header['PRAPPROVAL3_USER'].'<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 14%;"><div>&nbsp;'.$PR_APPROVAL2_TANDA . $PR_APPROVAL2_DATE.'</div><br/>'.$header['PRAPPROVAL2_USER'].'<br/></td>
                    <td style="border: 2px solid; text-align: center; height: 80px; width: 14%;"><div>&nbsp;'.$PR_APPROVAL1_TANDA . $PR_APPROVAL1_DATE.'</div><br/>'.$header['PRAPPROVAL1_USER'].'<br/></td>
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

        return $html;

    }
    public static function view_pdf($param){
        $html = $this->generate_html($param);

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
        $mpdf->SetWatermarkText("SHORTAGE PAYMENT");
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
            'pdf'=>$base64Data
        );
        return json_encode($hasil);


    }
    public static function uploadfile(){
        $this->load->database();
        $vjson = $this->input->post(NULL, TRUE);
        $vparam = json_decode($vjson['params'],true);
        $vdata = $vparam['vdata'];

        $config['upload_path']          = FCPATH  . '../document/pdf_files/';
        $config['file_name']            = str_replace('.', '', $vdata['PRNUMBER']);;
        $config['allowed_types']        = 'pdf';
        $config['max_size']             = 20480;
        $config['max_width']            = 1024;
        $config['overwrite'] = TRUE;
        $this->load->library('upload', $config);

        $nama_file = $_FILES['file']['name'];
        $ext = pathinfo($nama_file, PATHINFO_EXTENSION);

        $filepath = $config['upload_path'] . $config['file_name'] . '.' . $ext;
        if (file_exists($filepath)) {

            unlink($filepath);
        }

        if ( ! $this->upload->do_upload('file')) {
            $hasil = array(
                'success'=>'false',
                'message' => $this->upload->display_errors()
            );

        }else{
            $SQL = "
                update SETTLEMENT_HEADER set LAMPIRAN='" . $config['file_name'] . '.' . $ext . "' where
                PRNUMBER='" . $vdata['PRNUMBER'] . "'
            ";

            $this->db->simple_query($SQL);
                $hasil = array(
                    'success'=>'true',
                    'message' => 'upload image success'
                );
        }

        return json_encode($hasil);
    }
}
