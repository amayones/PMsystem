<?php

namespace App\Http\Controllers;

defined('BASEPATH') or exit('No direct script access allowed');

use Illuminate\Http\Request; // Ini adalah namespace yang benar
use Laravel\Lumen\Routing\Controller as BaseController;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Support\Facades\DB;

use App\Models\Mcron;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class C_cron extends BaseController
{
    public static function index()
    {
        $Mcron = new Mcron();
        $hasil = $Mcron->check_email();

        $MAINDATA = json_decode($hasil, true);

        if ($MAINDATA[0]['success'] == 'false') {
            print('data tidak ada');
            return false;
        }



        $DT_EMAIL = json_decode($MAINDATA[0]['pemail'], true);
        $DT_HEADER = json_decode($MAINDATA[0]['pheader'], true)[0];
        $DT_DETAIL = json_decode($MAINDATA[0]['pdetail'], true);

        // print_r($DT_HEADER);

        if ($DT_EMAIL[0]['MODULNAME'] == 'PAYMENT REQUEST') {
            $temp_html = self::temp_pr($DT_EMAIL, $DT_HEADER, $DT_DETAIL);
        }

        if ($DT_EMAIL[0]['MODULNAME'] == 'SETTLEMENT') {
            $temp_html = self::temp_settlement($DT_EMAIL, $DT_HEADER, $DT_DETAIL);
        }

        if ($DT_EMAIL[0]['MODULNAME'] == 'SHORTAGE') {
            $temp_html = self::temp_shortage($DT_EMAIL, $DT_HEADER, $DT_DETAIL);
        }

        // print($temp_html);
        // return false;




        // Buat instance PHPMailer
        $mail = new PHPMailer(true);

        try {
            // Konfigurasi pengaturan email
            $mail->isSMTP();
            $mail->Host = 'smtp.googlemail.com';  // Ganti dengan SMTP host Anda
            $mail->SMTPAuth = true;
            $mail->Username = 'support@tdkreasi.com'; // Ganti dengan email Anda
            $mail->Password = 'Tdkreasi1122!'; // Ganti dengan password email Anda
            $mail->SMTPSecure = 'tls'; // Pengaturan SSL
            $mail->Port = 587; // Port SSL Gmail

            // Set pengirim dan penerima email
            $mail->setFrom('development@sriwijaya-abadi.co.id', 'Tdkreasi System'); // Ganti dengan email dan nama Anda

            foreach ($DT_EMAIL as $item) {
                $mail->addAddress($item['EMAILTO'], $item['USERNAME']); // Ganti dengan email dan nama penerima
            }
            $mail->addAddress('hoirul.ahmad@gmail.com', 'Development'); // Ganti dengan email dan nama penerima
            //$mail->addAddress('arif.nopiyanto@astra-visteon.com', 'Bpk Arif Nopiyanto'); // Ganti dengan email dan nama penerima
            //$mail->addAddress('destya.wijayanti@astra-visteon.com', 'Ibu Destya'); // Ganti dengan email dan nama penerima

            // Konten email
            $mail->isHTML(true);
            $mail->Subject = 'APPROVAL PETTY CASH ' . $DT_EMAIL[0]['MODULNAME'] . ' NO : ' . $DT_HEADER['PRNUMBER'];

            $mail->Body = $temp_html;
            // Kirim email
            $mail->send();
            echo 'Email has been sent';
        } catch (Exception $e) {
            echo 'Message could not be sent. Mailer Error: ', $mail->ErrorInfo;
        }
    }
    static function temp_pr($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $temp_html = '<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>

                <div class="button-container">
                    <a href="' . config('var.base_url') . '/cron/approve"><button>Approve</button></a>
                    <a href="' . config('var.base_url') . '/cron/revise"><button>Revise</button></a>
                </div>
                <div>&nbsp;</div>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Document</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_EMAIL[0]['MODULNAME'] . '</td>
                            <td style="padding: 3.5px; width:2%;"></td>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Vendor</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_HEADER['PRSUPNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Department</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDEPTNAME'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">PO/Invoice</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRPOINVOICE'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Document No</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRNUMBER'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Date</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDATE'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Amount</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['PRAMOUNT'], 2, ',', '.') . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Says</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['TERBILANG'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Remark</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRREMARK'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>

                    </table>
                </div>

                <div style="width: 100%;float:left;">&nbsp;<div>

                <div style="width: 60%;float:left;">
                    <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">
                        <tr>
                        <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                        <td style="border: 2px solid; padding: 3.5px; width:64%;font-weight:bold;">Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:30%;font-weight:bold;">Amount</td>
                        </tr>
                        ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                                <tr>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>

                                </tr>';
        }


        $temp_html .= '
                    </table>
                </div>
                ';

        return $temp_html;
    }
    static function temp_settlement($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $temp_html = '<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>

                <div class="button-container">
                    <a href="' . config('var.base_url') . '/cron/approve"><button>Approve</button></a>
                    <a href="' . config('var.base_url') . '/cron/revise"><button>Revise</button></a>
                </div>
                <div>&nbsp;</div>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Document</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_EMAIL[0]['MODULNAME'] . '</td>
                            <td style="padding: 3.5px; width:2%;"></td>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Vendor</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_HEADER['PRSUPNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Department</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDEPTNAME'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">PO/Invoice</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRPOINVOICE'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Document No</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['SETLE_NUMBER'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Date</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDATE'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">PR</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_PR'], 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Amount</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_SETLE'], 2, ',', '.') . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Says</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['TERBILANG'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Remark</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRREMARK'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>

                    </table>
                </div>

                <div style="width: 100%;float:left;">&nbsp;<div>

                <div style="width: 60%;float:left;">
                    <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">
                        <tr>
                        <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                        <td style="border: 2px solid; padding: 3.5px; width:64%;font-weight:bold;">Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:30%;font-weight:bold;">Amount</td>
                        </tr>
                        ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                                <tr>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>

                                </tr>';
        }


        $temp_html .= '
                    </table>
                </div>
                ';

        return $temp_html;
    }
    static function temp_shortage($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $temp_html = '<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>

                <div class="button-container">
                    <a href="' . config('var.base_url') . '/cron/approve"><button>Approve</button></a>
                    <a href="' . config('var.base_url') . '/cron/revise"><button>Revise</button></a>
                </div>
                <div>&nbsp;</div>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Document</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_EMAIL[0]['MODULNAME'] . '</td>
                            <td style="padding: 3.5px; width:2%;"></td>
                            <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Vendor</td>
                            <td style="border: 2px solid; padding: 3.5px; width:35%;text-align: left;">' . $DT_HEADER['PRSUPNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Department</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDEPTNAME'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">PO/Invoice</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRPOINVOICE'] . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Document No</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['SHORTAGE_NUMBER'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Date</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRDATE'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">PR</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_PR'], 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Amount</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_DIFF'] * -1, 2, ',', '.') . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Settlement</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_SETLE'], 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Says</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['TERBILANG'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="border: 2px solid; padding: 3.5px; font-weight:bold;">Remark</td>
                            <td style="border: 2px solid; padding: 3.5px; text-align: left;">' . $DT_HEADER['PRREMARK'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>

                    </table>
                </div>

                <div style="width: 100%;float:left;">&nbsp;<div>

                <div style="width: 60%;float:left;">
                    <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">
                        <tr>
                        <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                        <td style="border: 2px solid; padding: 3.5px; width:64%;font-weight:bold;">Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:30%;font-weight:bold;">Amount</td>
                        </tr>
                        ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                                <tr>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>

                                </tr>';
        }


        $temp_html .= '
                    </table>
                </div>
                ';

        return $temp_html;
    }
    function approve()
    {

        print('approve');
    }
    function revise()
    {

        print('revise');
    }
}
