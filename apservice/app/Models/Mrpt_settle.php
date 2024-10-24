<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;

class Mrpt_settle extends Model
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
                return response()->json(['error' => 'Invalid method'], 400);
        }
    }

    public static function read_data($param)
    {
        $query = DB::table('VW_SETTLEMENT as A')
            ->select(
                'A.PRID',
                'A.PRNUMBER',
                'A.PRDEPTCODE',
                'A.PRDEPTNAME',
                'A.PRDATE',
                'A.PRSUPDUEDATE',
                'A.PRSUPCODE',
                'A.PRSUPNAME',
                'A.PRPOINVOICE',
                'A.PRPOINVOICE_DATE',
                'A.AMOUNT_PR',
                'A.AMOUNT_SETLE',
                'A.AMOUNT_DIFF',
                'A.SETLE_STATUS',
                'A.SETLE_DATE',
                'A.SETLE_NUMBER',
                'A.PRCURR',
                'A.PRREMARK',
                'A.PRSTATUS',
                'A.LAMPIRAN',
                'A.PRPOSTING_USER',
                'A.PRPOSTING_DATE',
                'A.PRCANCEL_USER',
                'A.PRCANCEL_DATE',
                'A.PRAPPROVAL1_USER',
                'A.PRAPPROVAL1_DATE',
                'A.PRAPPROVAL2_USER',
                'A.PRAPPROVAL2_DATE',
                'A.PRAPPROVAL3_USER',
                'A.PRAPPROVAL3_DATE',
                'A.PRAPPROVAL4_USER',
                'A.PRAPPROVAL4_DATE',
                'C.PRAPPROVAL1_USER',
                'C.PRAPPROVAL1_DATE',
                'C.PRAPPROVAL2_USER',
                'C.PRAPPROVAL2_DATE',
                'C.PRAPPROVAL3_USER',
                'C.PRAPPROVAL3_DATE',
                'C.PRAPPROVAL4_USER',
                'C.PRAPPROVAL4_DATE',
                'C.PRAPPROVAL5_USER',
                'C.PRAPPROVAL5_DATE',
                'A.SYSCREATEUSER',
            DB::raw("FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE"),
                'A.SYSUPDATEUSER',
            DB::raw("FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE"),
            DB::raw("
                CASE
                    WHEN A.PRSTATUS='OPEN' THEN '-'
                    WHEN A.PRSTATUS='REVISE' THEN '-'
                    WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL1_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL1'
                    ))
                    WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL2_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL2'
                    ))
                    WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL3_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL3'
                    ))
                    WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL4_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL4'
                    ))
                    WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL1_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL1'
                    ))
                    WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL2_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL2'
                    ))
                    WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL3_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL3'
                    ))
                    WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL4_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL4'
                    ))
                    WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL5_USER ='' THEN CONCAT('Waiting For Approval: ',(
                        SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
                        INNER JOIN CPUSER B ON VW_APPROVAL.USERLOGIN = B.USERLOGIN
                        WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL5'
                    ))
                    ELSE 'Approved'
                END as STDOKUMEN
            ")
            )
            ->leftJoin('VW_SHORTAGE_PAYMENT as C', 'A.PRNUMBER', '=', 'C.PRNUMBER')
            ->where('A.PRSTATUS', 'POSTING');

        // Applying keywhere filters
        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where("A." . $val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }

        // Applying filter if present
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $query->where("A." . $val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }


        $count = $query->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
                $query->orderBy("A." . $val['property'], $val['direction']);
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

        $query = DB::table('SETTLEMENT_LOG AS A')
            ->select([
                'PRID',
                'PRNUMBER',
                'REMARK',
                'CATEGORY',
                'SYSCREATEUSER',
                'SYSCREATEDATE'
            ])
            ->where('A.PRNUMBER', $vdata['PRNUMBER']);

        // Applying keywhere filters if present
        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        // Applying filters if present
        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $colname = ['SYSUPDATEDATE', 'SYSCREATEDATE'];
                if (in_array($val['property'], $colname)) {
                    $query->whereRaw("TO_CHAR({$val['property']}, 'YYYY-MM-DD HH24:MI:SS') LIKE ?", ['%' . $val['value'] . '%']);
                } else {
                    $query->whereRaw("UPPER({$val['property']}) LIKE ?", ['%' . strtoupper($val['value']) . '%']);
                }
            }
        }

        $count = $query->count();

        // Applying limit and offset if present
        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        // Applying sorting if present
        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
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
        $result = DB::table('SETTLEMENT_DETAIL')
            ->where('PRNUMBER', $param['PRNUMBER'])
            ->get();

        return json_encode($result);
    }

    public static function process_data($param)
    {
        $data = [
            '@VUSERLOGIN' =>  $param['VUSERLOGIN'],
            '@VMODULE' =>  $param['module'],
            '@VDATA' =>  $param['vdata'],
            '@VITEM' =>  $param['vitem'],
        ];

        $rows = DB::select("EXEC SP_PROCESS_SETTLEMENT @VUSERLOGIN = ?, @VMODULE = ?, @VDATA = ?, @VITEM = ?", $data);

        return json_encode($rows);
    }
    public static function pdfSettlement($header, $detail)
    {
        $html = '
            <div style="float: left; width: 80%">&nbsp;</div>
            <div style="float: left; width: 20%">
            <table style="border: 2px solid; width: 100%; float: left;">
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
                    <table style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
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
                    <table style="font-size: 10pt; font-weight:bold; border-collapse: collapse; width: 100%; float: left;">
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
                <table style="font-size: 18pt; font-weight:bold; border-collapse: collapse; width: 100%;">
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
                <table style="font-size: 8pt; border: 2px solid; width: 100%; float: left;">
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
                <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['TOTAL_ADVANCE'], 2, ',', '.') . '</td>
            </tr>
            <tr>
                <td colspan="5" style="text-align:right;font-size: 10pt;font-weight:bold;padding: 5px;">Total Remaining</td>
                <td style="border: 2px solid; padding: 5px;width: 10%;text-align:right;">' . number_format($header['AMOUNT_SETLE'] - $header['TOTAL_ADVANCE'], 2, ',', '.') . '</td>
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
    // function download_file($param)
    // {
    //     $arr_field = array(
    //         'SETLE_STATUS' => 'A.SETLE_STATUS',
    //         'PRNUMBER' => 'A.PRNUMBER',
    //         'PRDATE' => 'A.PRDATE',
    //         'SETLE_NUMBER' => 'A.SETLE_NUMBER',
    //         'SETLE_DATE' => 'A.SETLE_DATE',
    //         'PRREMARK' => 'A.PRREMARK',
    //         'PRCURR' => 'A.PRCURR',
    //         'AMOUNT_PR' => 'A.AMOUNT_PR',
    //         'AMOUNT_SETLE' => 'A.AMOUNT_SETLE',
    //         'AMOUNT_DIFF' => 'A.AMOUNT_DIFF',
    //         'PRPOINVOICE' => 'A.PRPOINVOICE',
    //         'PRSTATUS' => 'A.PRSTATUS',
    //         'PRSUPCODE' => 'A.PRSUPCODE',
    //         'PRSUPNAME' => 'A.PRSUPNAME',
    //         'STDOKUMEN' => 'STDOKUMEN',
    //         'SYSCREATEUSER' => 'A.SYSCREATEUSER',
    //         'SYSCREATEDATE' => 'A.SYSCREATEDATE',
    //     );

    //     $this->load->database();

    //     // Membuat query dasar
    //     $SQL = "
    // SELECT
    // A.SETLE_STATUS,
    // A.PRNUMBER,
    // A.PRDATE,
    // A.SETLE_NUMBER,
    // A.SETLE_DATE,
    // A.PRREMARK,
    // A.PRCURR,
    // A.AMOUNT_PR,
    // A.AMOUNT_SETLE,
    // A.AMOUNT_DIFF,
    // A.PRPOINVOICE,
    // A.PRSTATUS,
    // A.PRSUPCODE,
    // A.PRSUPNAME,
    // CASE
    //     WHEN A.PRSTATUS='OPEN' THEN '-'
    //     WHEN A.PRSTATUS='REVISE' THEN '-'
    //     WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL1'
    //     ))
    //     WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL2'
    //     ))
    //     WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL3_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL3'
    //     ))
    //     WHEN A.SETLE_STATUS!='SHORTAGE' AND A.PRAPPROVAL4_USER ='' THEN concat('Waiting For Approval: ',(
    //     SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //     INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //     WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SETTLEMENT' AND APPROVAL1='PR_APPROVAL4'
    //     ))
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL1'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL2'
    //             )

    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL3_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL3'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL4_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL4'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL1_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL1'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL2_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL2'
    //             )

    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL3_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL3'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL4_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL4'
    //             )
    //             )
    //             WHEN A.SETLE_STATUS='SHORTAGE' AND C.PRAPPROVAL5_USER ='' THEN concat('Waiting For Approval: ',(
    //             SELECT TOP 1 B.USERNAME FROM VW_APPROVAL
    //             INNER JOIN CPUSER B on VW_APPROVAL.USERLOGIN = B.USERLOGIN
    //             WHERE VW_APPROVAL.DEPTCODE=A.PRDEPTCODE AND MODULNAME='SHORTAGE' AND APPROVAL1='PR_APPROVAL5'
    //             )
    //             )

    //     ELSE 'Approved'
    // END as STDOKUMEN,
    // A.SYSCREATEUSER,
    // FORMAT(A.SYSCREATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSCREATEDATE,
    // A.SYSUPDATEUSER,
    // FORMAT(A.SYSUPDATEDATE,'yyyy-MM-dd HH:mm:ss') as SYSUPDATEDATE
    // FROM VW_SETTLEMENT A
    // LEFT JOIN VW_SHORTAGE_PAYMENT C ON A.PRNUMBER = C.PRNUMBER
    // WHERE A.PRSTATUS='POSTING'
    // ";

    //     // Tambahkan filter jika ada
    //     if (array_key_exists('filter', $param)) {
    //         $keyval = json_decode($param['filter'], true);
    //         foreach ($keyval as $key => $val) {
    //             if (array_key_exists($val['property'], $arr_field)) {
    //                 $SQL .= " AND " . $arr_field[$val['property']] . " LIKE '%" . $this->db->escape_like_str($val['value']) . "%'";
    //             }
    //         }
    //     }

    //     $query = $this->db->query($SQL);
    //     $rows = $query->result_array();

    //     $spreadsheet = new Spreadsheet();
    //     $worksheet = $spreadsheet->getActiveSheet();

    //     // Nama kolom dari hasil Query
    //     $header = $query->field_data();

    //     // Buat header kolom berdasarkan metadata
    //     $columnIndex = 1;
    //     foreach ($header as $field) {
    //         $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
    //         $worksheet->setCellValue($columnLetter . '1', $field->name);
    //         $columnIndex++;
    //     }

    //     // Isi data mulai dari baris ke-2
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

    //     // Simpan file yang dimodifikasi sebagai file baru
    //     $date   = new DateTime();
    //     $vfilename = "download_report_settlement_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
    //     $outputFilePath = FCPATH  . '../z_download/' . $vfilename;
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
