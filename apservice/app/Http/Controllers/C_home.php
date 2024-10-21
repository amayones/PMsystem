<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use App\Models\Mconfigkey;
use App\Models\Mauth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Log;
use App\Models\Mby_email;
use App\Models\Mcron;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\Facades\JWTAuth;

class C_home extends Controller
{
    public function index()
    {
        return response()->json(["message" => "haloo"]);
    }

    public function module(Request $request)
    {
        $module = $request->segment(3);
        $modelClass = 'App\\Models\\M' . $module;

        if (!class_exists($modelClass)) {
            return response()->json(["error" => "Model not found"], 404);
        }

        $model = new $modelClass;
        $dtinput = array_merge($request->post(), $request->query());
        $validate = json_decode($dtinput['validate'], true);
        $xaction = $validate["xfunction"];

        $data = $model->$xaction($dtinput);
        return response()->json($data);
    }

    public function api(Request $request)
    {
        $configKeyModel = new Mconfigkey();
        $hasil = $configKeyModel->checktoken();
        $vtoken = json_decode($hasil, true);

        if ($vtoken['success'] == 'false') {
            return response()->json($hasil, 401); // Unauthorized
        }

        $module = $request->segment(3);
        $moduleview = $request->segment(4);

        if ($moduleview === 'uploadfile') {
            return $this->uploadfile($vtoken, $request);
        }

        $modelClass = 'App\\Models\\M' . $module;

        if (!class_exists($modelClass)) {
            return response()->json(["error" => "Model not found"], 404);
        }

        $model = new $modelClass;
        $xaction = $request->segment(5, 'read'); // Default to 'read'
        $dtinput = '';

        if ($xaction === 'read') {
            $dtinput = array_merge($request->post(), $request->query(), [
                'VUSERLOGIN' => $vtoken['data']['VUSERLOGIN'],
                'VUSERNAME' => $vtoken['data']['VUSERNAME'],
                'ID_COMPANY' => $vtoken['data']['VUSERDEPT']
            ]);
        } else {
            $json = $request->getContent();
            $dtinput = json_decode($json, true);
            $dtinput = array_merge($dtinput, [
                'VUSERLOGIN' => $vtoken['data']['VUSERLOGIN'],
                'VUSERNAME' => $vtoken['data']['VUSERNAME'],
                'ID_COMPANY' => $vtoken['data']['VUSERDEPT']
            ]);
        }

        $data = $model->$xaction($dtinput);
        return response()->json($data);
    }

    public function uploadfile($vtoken, Request $request)
    {
        $vjson = $request->post();
        $vparam = json_decode($vjson['params'], true);

        $path = '../z_upload/' . $vparam['npath'] . "/";
        $filename = 'upload_' . $vparam['nfile'] . '.xlsx';

        if (Storage::exists($path . $filename)) {
            Storage::delete($path . $filename); // Delete the existing file
        }

        $request->validate([
            'file' => 'required|file|mimes:xlsx|max:20480' // Validate file
        ]);

        $request->file('file')->storeAs($path, $filename);

        $modelClass = 'App\\Models\\M' . $vparam['module'];

        if (!class_exists($modelClass)) {
            return response()->json(["error" => "Model not found"], 404);
        }

        $model = new $modelClass;
        $dtinput = array_merge($vparam, [
            'VUSERLOGIN' => $vtoken['data']['VUSERLOGIN'],
            'VUSERNAME' => $vtoken['data']['VUSERNAME'],
            'ID_COMPANY' => $vtoken['data']['VUSERDEPT'],
            'vmodule' => 'read_file',
        ]);

        $data = $model->uploadfile($dtinput);
        return response()->json($data);
    }

    public function auth(Request $request)
    {
        $payload = $request->json()->all();
        $method = $payload['method'];

        $result = \App\Models\Mlogin::handleAction($method, $payload['data']);

        print($result);
    }

    public function reload(Request $request)
    {
        $payload = JWTAuth::parseToken()->getPayload()->toArray();
        $method = 'reload';
        $data = array(
            'username' => $payload['sub']
        );
        $result = \App\Models\Mlogin::handleAction($method, $data);

        print($result);
    }

    public function general($A, $B, Request $request)
    {
        $jwt_data = JWTAuth::parseToken()->getPayload()->toArray();
        $payload = $request->all();
        $payload['VUSERLOGIN'] = $jwt_data['sub'];
        $modelClass = "\\App\\Models\\" . ucfirst('M' . $A);
        // check Class Model
        if (!class_exists($modelClass)) {
            return response()->json([
                'success' => 'false',
                'message' => 'Model not found'
            ], 404);
        }
        $method = 'read';
        if ($A !== $B) {
            $method = 'read';
        } else {
            $method = $payload['method'];
        }
        // check Method
        if (!method_exists($modelClass, $method)) {
            return response()->json([
                'success' => 'false',
                'message' => "Method '$method' not found in model M'$A'"
            ], 404);
        }


        try {
            $result = $modelClass::$method($payload);
            print($result);
        } catch (\Exception $e) {
            return response()->json([
                'success' => 'false',
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }
    // Method for sending a test email
    public function test_email()
    {
        $mail = new PHPMailer(true);

        try {
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = 'support@tdkreasi.com';
            $mail->Password = 'Tdkreasi1122!';
            $mail->SMTPSecure = 'ssl';
            $mail->Port = 465;

            // Set sender and receiver details
            $mail->setFrom('support@tdkreasi.com', 'Tdkreasi System');
            $mail->addAddress('hoirul.ahmad@gmail.com', 'Development');

            $mail->isHTML(true);
            $mail->Subject = 'Test email';
            $mail->Body = '<b>Test email</b>';

            $mail->send();
            return response()->json(['message' => 'Email has been sent']);
        } catch (Exception $e) {
            return response()->json(['error' => 'Mailer Error: ' . $mail->ErrorInfo]);
        }
    }

    // Method for sending actual emails
    public function send_email()
    {
        // Assuming you have a model for this check
        $cron = new Mcron();
        $hasil = $cron->check_email();
        Log::info('Email Check Result: ', ['hasil' => $hasil]);

        $mainData = json_decode($hasil, true);
        if ($mainData[0]['success'] == 'false') {
            return response()->json(['error' => 'No email data available']);
        }
        $dtEmail = json_decode($mainData[0]['pemail'], true);
        $dtHeader = json_decode($mainData[0]['pheader'], true)[0];
        $dtDetail = json_decode($mainData[0]['pdetail'], true);

        // Create the HTML template based on MODULNAME
        if ($dtEmail[0]['MODULNAME'] === 'PAYMENT REQUEST') {
            $tempHtml = $this->temp_pr($dtEmail, $dtHeader, $dtDetail);
        } elseif ($dtEmail[0]['MODULNAME'] === 'SETTLEMENT') {
            $tempHtml = $this->temp_settlement($dtEmail, $dtHeader, $dtDetail);
        } elseif ($dtEmail[0]['MODULNAME'] === 'SHORTAGE') {
            $tempHtml = $this->temp_shortage($dtEmail, $dtHeader, $dtDetail);
        } elseif ($dtEmail[0]['MODULNAME'] === 'CLOSING') {
            $tempHtml = $this->temp_closing($dtEmail, $dtHeader, $dtDetail);
        } elseif ($dtEmail[0]['MODULNAME'] === 'REVISE') {
            $tempHtml = $this->temp_revise($dtEmail, $dtHeader, $dtDetail);
        }

        $mail = new PHPMailer(true);

        try {
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = 'support@tdkreasi.com';
            $mail->Password = 'Tdkreasi1122!';
            $mail->SMTPSecure = 'ssl';
            $mail->Port = 465;

            $mail->setFrom('support@tdkreasi.com', 'Tdkreasi System');

            // Add recipients
            foreach ($dtEmail as $item) {
                $mail->addAddress($item['EMAILTO'], $item['USERNAME']);
            }

            $mail->addAddress('hris.devel2@gmail.com', 'Development');

            // Set email content
            $mail->isHTML(true);
            if ($dtEmail[0]['MODULNAME'] === 'CLOSING') {
                $mail->Subject = 'PAYMENT REQUEST RELEASE NO: ' . $dtHeader['PRNUMBER'];
            } elseif ($dtEmail[0]['MODULNAME'] === 'REVISE') {
                $mail->Subject = 'PETTY CASH REVISE NO: ' . $dtHeader['PRNUMBER'];
            } else {
                $mail->Subject = 'APPROVAL PETTY CASH ' . $dtEmail[0]['MODULNAME'] . ' NO: ' . $dtHeader['PRNUMBER'];
            }

            $mail->Body = $tempHtml;
            $mail->send();
            return response()->json(['message' => 'Email sent successfully']);
        } catch (Exception $e) {
            return response()->json(['error' => 'Mailer Error: ' . $mail->ErrorInfo]);
        }
    }

    function temp_pr($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $vlink = $this->getlink($DT_EMAIL);

        $temp_html = '<!DOCTYPE html>
          <html lang="en">
          <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Email Template</title>
          </head>
          <body>
              <div style="width: 100%;float:left">
                  <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                      <tr>
                          <td style="padding: 3.5px;">Dear Bapak/Ibu ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">New payment request creation requires your approval. </td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">Following is the request summary</td>
                      </tr>
                  </table>
              </div>
              
              <div style="height:10px;"></div>
              ';

        $temp_html .= '
              <div>&nbsp;</div>
              <div style="width: 100%;float:left">
                  <table border="1" cellpadding="3" cellspacing="0" style="width: 100%; font-size: 10pt;">
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Module</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' .  $DT_EMAIL[0]['MODULNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Department</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDEPTNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Document No</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRNUMBER'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Date</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDATE'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Amount</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['PRAMOUNT'], 2, ',', '.') . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Says</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['TERBILANG'] . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Remark</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRREMARK'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Vendor</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRSUPNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">PO/Invoice</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRPOINVOICE'] . '</font>
                          </td>
                      </tr>
                          
                  </table>
              </div>
              
              <div style="width: 100%;float:left;">&nbsp;<div>
              
              <div style="width: 100%;float:left;">
                  <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">        
                      <tr>
                      <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                      <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">G/L Account</td>
                      <td style="border: 2px solid; padding: 3.5px; width:22%;font-weight:bold;">G/L Description</td>
                      <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">Cost Center</td>
                      <td style="border: 2px solid; padding: 3.5px; width:24%;font-weight:bold;">Description</td>
                      <td style="border: 2px solid; padding: 3.5px; width:20%;font-weight:bold;">Amount</td>
                      </tr>
                      ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                              <tr>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_ACCOUNT'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_DESCRIPTION'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['CC_NO'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                                  
                              </tr>';
        }


        $temp_html .= '
                  </table>
              </div>
      
      <div style="height:10px;"></div>
              <table cellspacing="30" cellpadding="2" border="0">
              <tr>';
        if ($DT_EMAIL[0]['BTAPPROVE'] == 'YES') {
            $temp_html .= '
                        <td align="left" bgcolor="#226cff"  width="100px" style="padding: 10px 20px; text-align: center;">
                            <a href="' . url('home/approve?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Approve</a>
                        </td>
                        <td align="left" bgcolor="#E81C1C"  width="100px" style="padding: 10px 20px; text-align: center;">
                            <a href="' . url('home/revise?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Revise</a>
                        </td>
                        <td align="left" bgcolor="#b8adad" width="100px" style="padding: 10px 20px; text-align: center;">
                            <a href="' . env('APP_URL') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: black;">See Details</a>
                        </td>';
        } else {
            $temp_html .= '
                        <td align="left" bgcolor="#226cff" width="100px" style="padding: 10px 20px; text-align: center;">
                            <a href="' . env('APP_URL') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Approve</a>
                        </td>';
        }
        $temp_html .= '
      </tr>
              </table>';

        return $temp_html;
    }

    function temp_settlement($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $vlink = $this->getlink($DT_EMAIL);
        $temp_html = '
        <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                        <tr>
                            <td style="padding: 3.5px;">Dear Bapak/Ibu ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">New advance settlement creation requires your approval. </td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">Following is the request summary</td>
                        </tr>
                    </table>
                </div>
                
                <div style="height:10px;"></div>
                ';

        $temp_html .= '             
				<div>&nbsp;</div>
                <div style="width: 100%;float:left">
                    <table border="1" cellpadding="3" cellspacing="0" style="width: 100%; font-size: 10pt;">
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Module</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' .  $DT_EMAIL[0]['MODULNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Department</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRDEPTNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Document No</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['SETLE_NUMBER'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Date</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRDATE'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">PR</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_PR'], 2, ',', '.') . '</font>
                            </td>
                            
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Settlement</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_SETLE'], 2, ',', '.') . '</font>
                            </td>   
                            
                        </tr>
			            <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Amount Diff</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_DIFF'], 2, ',', '.') . '</font>
                            </td>
                            
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Says</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['TERBILANG'] . '</font>
                            </td>
                            
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Remark</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRREMARK'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Vendor</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRSUPNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">PO/Invoice</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRPOINVOICE'] . '</font>
                            </td>
                        </tr>
                            
                    </table>
                </div>
                
                <div style="width: 100%;float:left;">&nbsp;<div>
                
                <div style="width: 100%;float:left;">
                    <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">        
                        <tr>
                        <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                        <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">G/L Account</td>
                        <td style="border: 2px solid; padding: 3.5px; width:22%;font-weight:bold;">G/L Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">Cost Center</td>
                        <td style="border: 2px solid; padding: 3.5px; width:24%;font-weight:bold;">Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:20%;font-weight:bold;">Amount</td>
                        </tr>
                        ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                                <tr>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_ACCOUNT'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CC_NO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                                    
                                </tr>';
        }


        $temp_html .= '
                    </table>
                </div>
		
				<div style="height:10px;"></div>
                <table cellspacing="10" cellpadding="2" border="0">
                <tr>';
        if ($DT_EMAIL[0]['BTAPPROVE'] == 'YES') {
            $temp_html .= '
                      <td align="left" bgcolor="#226cff"  width="100px" style="padding: 10px 20px; text-align: center;">
                          <a href="' . url('home/approve?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white; ">Approve</a>
                      </td>
                      <td align="left" bgcolor="#E81C1C"  width="100px">
                          <a href="' . url('home/revise?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white; ">Revise</a>
                      </td>
                      <td align="left" bgcolor="#b8adad"  width="100px" style="padding: 10px 20px; text-align: center;">
                          <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: black; ">See Details</a>
                      </td>';
        } else {
            $temp_html .= '
                      <td align="left" bgcolor="#226cff"  width="100px" style="padding: 10px 20px; text-align: center;">
                          <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white; ">Approve</a>
                      </td>';
        }
        $temp_html .= '
				</tr>
				</table> ';
        return $temp_html;
    }

    function temp_shortage($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $vlink = $this->getlink($DT_EMAIL);
        $temp_html = '<!DOCTYPE html>
          <html lang="en">
          <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Email Template</title>
          </head>
          <body>
              <div style="width: 100%;float:left">
                  <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                      <tr>
                          <td style="padding: 3.5px;">Dear Bapak/Ibu ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">New shortage payment requires your approval. </td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">Following is the request summary</td>
                      </tr>
                  </table>
              </div>
              
              <div style="height:10px;"></div>
              ';

        $temp_html .= '
              <div>&nbsp;</div>
      <div style="width: 100%;float:left">
                  <table border="1" cellpadding="3" cellspacing="0" style="width: 100%; font-size: 10pt;">
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Module</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' .  $DT_EMAIL[0]['MODULNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Department</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDEPTNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Document No</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['SHORTAGE_NUMBER'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Date</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDATE'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">PR</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_PR'], 2, ',', '.') . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Settlement</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_SETLE'], 2, ',', '.') . '</font>
                          </td>   
                          
                      </tr>
                <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Amount</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_DIFF'], 2, ',', '.') . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Says</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['TERBILANG'] . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Remark</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRREMARK'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Vendor</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRSUPNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">PO/Invoice</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRPOINVOICE'] . '</font>
                          </td>
                      </tr>
                          
                  </table>
              </div>
              
              <div style="width: 100%;float:left;">&nbsp;<div>
              
              <div style="width: 100%;float:left;">
                  <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">        
                      <tr>
                      <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                      <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">G/L Account</td>
                      <td style="border: 2px solid; padding: 3.5px; width:22%;font-weight:bold;">G/L Description</td>
                      <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">Cost Center</td>
                      <td style="border: 2px solid; padding: 3.5px; width:24%;font-weight:bold;">Description</td>
                      <td style="border: 2px solid; padding: 3.5px; width:20%;font-weight:bold;">Amount</td>
                      </tr>
                      ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                              <tr>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_ACCOUNT'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_DESCRIPTION'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['CC_NO'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                                  
                              </tr>';
        }


        $temp_html .= '
                  </table>
              </div>
  
      <div style="height:10px;"></div>
              <table cellspacing="10" cellpadding="2" border="0">
              <tr>';
        if ($DT_EMAIL[0]['BTAPPROVE'] == 'YES') {
            $temp_html .= '
                    <td align="left" bgcolor="#226cff" width="100px" style="padding: 10px 20px; text-align: center;">
                        <a href="' . url('home/approve?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Approve</a>
                    </td>
                    <td align="left" bgcolor="#E81C1C" width="100px">
                        <a href="' . url('home/revise?' . $vlink) . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Revise</a>
                    </td>
                    <td align="left" bgcolor="#b8adad" width="100px" style="padding: 10px 20px; text-align: center;">
                        <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: black;">See Details</a>
                    </td>';
        } else {
            $temp_html .= '
                    <td align="left" bgcolor="#226cff" width="100px" style="padding: 10px 20px; text-align: center;">
                        <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: white;">Approve</a>
                    </td>';
        }

        $temp_html .= '
      </tr>
              </table>';

        return $temp_html;
    }

    function temp_closing($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $vlink = $this->getlink($DT_EMAIL);

        $temp_html = '<!DOCTYPE html>
          <html lang="en">
          <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Email Template</title>
          </head>
          <body>
              <div style="width: 100%;float:left">
                  <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                      <tr>
                          <td style="padding: 3.5px;">Dear Bapak/Ibu ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">Payment Request No ' . $DT_HEADER['PRNUMBER'] . ' is Full Approved. please contact the cashier (fin-acc). </td>
                      </tr>
                      <tr>
                          <td style="padding: 3.5px;">Following is the request summary</td>
                      </tr>
                  </table>
              </div>
              
              <div style="height:10px;"></div>
              ';

        $temp_html .= '
              <div>&nbsp;</div>
              <div style="width: 100%;float:left">
                  <table border="1" cellpadding="3" cellspacing="0" style="width: 100%; font-size: 10pt;">
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Requested By</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' .  $DT_HEADER['SYSCREATEUSER'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Company</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' .  $DT_HEADER['PRSUPNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Department</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDEPTNAME'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Date</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRDATE'] . '</font>
                          </td>
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Amount</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['PRAMOUNT'], 2, ',', '.') . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Says</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['TERBILANG'] . '</font>
                          </td>
                          
                      </tr>
                      <tr>
                          <th align="left" width="120px" bgcolor="#CFD8DC">
                              <font face="Calibri" size="3">Remark</font>
                          </th>
                          <td colspan="2"  >
                              <font face="Calibri" size="3">' . $DT_HEADER['PRREMARK'] . '</font>
                          </td>
                      </tr>
                  </table>
              </div>
              
              <div style="width: 100%;float:left;">&nbsp;<div>
              
              <div style="width: 60%; float:left;">
                  <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">        
                      <tr>
                      <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                      <td style="border: 2px solid; padding: 3.5px; width:16%;font-weight:bold;">Date</td>
                      <td style="border: 2px solid; padding: 3.5px; width:18%;font-weight:bold;">Role Name</td>
                      <td style="border: 2px solid; padding: 3.5px; width:18%;font-weight:bold;">User Name</td>
                      <td style="border: 2px solid; padding: 3.5px; width:14%;font-weight:bold;">Action</td>
                      <td style="border: 2px solid; padding: 3.5px; width:30%;font-weight:bold;">Notes</td>
                      </tr>
                      ';
        $count = 1;
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                              <tr>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $count . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . date('d-m-Y H:i:s', strtotime($item['TANGGAL'])) . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['PROSES'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['USER_NAME'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['STATUS'] . '</td>
                                  <td style="border: 2px solid; padding: 3.5px;">' . $item['NOTES'] . '</td>
                                  
                              </tr>';
            $count++;
        }


        $temp_html .= '
                  </table>
              </div>
  
      <div style="height:10px;"></div>
              <table cellspacing="30" cellpadding="2" border="0">
              <tr>';

        $temp_html .= '
               <td align="left" bgcolor="#b8adad"  width="100px" style="padding: 10px 20px; text-align: center;">
                  <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: black; ">See Details</a>
              </td>';

        $temp_html .= '
              </tr>
              </table>';

        return $temp_html;
    }

    function temp_revise($DT_EMAIL, $DT_HEADER, $DT_DETAIL)
    {
        $vlink = $this->getlink($DT_EMAIL);

        $temp_html = '<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                        <tr>
                            <td style="padding: 3.5px;">Dear Bapak/Ibu ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">Please Revise your Request document. </td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">Following is the request summary</td>
                        </tr>
                    </table>
                </div>
                
                <div style="height:10px;"></div>
				';

        $temp_html .= '
                <div>&nbsp;</div>
                <div style="width: 100%;float:left">
                    <table border="1" cellpadding="3" cellspacing="0" style="width: 100%; font-size: 10pt;">
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Module</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' .  $DT_EMAIL[0]['MODULNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Department</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRDEPTNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Document No</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRNUMBER'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Date</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRDATE'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Amount</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['PRAMOUNT'], 2, ',', '.') . '</font>
                            </td>
                            
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Says</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['TERBILANG'] . '</font>
                            </td>
                            
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Remark</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRREMARK'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">Vendor</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRSUPNAME'] . '</font>
                            </td>
                        </tr>
                        <tr>
                            <th align="left" width="120px" bgcolor="#CFD8DC">
                                <font face="Calibri" size="3">PO/Invoice</font>
                            </th>
                            <td colspan="2"  >
                                <font face="Calibri" size="3">' . $DT_HEADER['PRPOINVOICE'] . '</font>
                            </td>
                        </tr>
                            
                    </table>
                </div>
                
                <div style="width: 100%;float:left;">&nbsp;<div>
		
				<div style="height:10px;"></div>
                <table cellspacing="30" cellpadding="2" border="0">
                <tr>';

        $temp_html .= '
                <td align="left" bgcolor="#b8adad"  width="100px" style="padding: 10px 20px; text-align: center;">
                    <a href="' . config('app.url') . '" style="text-decoration: none; font-family: Arial, Tahoma; font-size: 12pt; color: black; ">See Details</a>
                </td>';

        $temp_html .= '
                </tr>
                </table>';

        return $temp_html;
    }

    function sample_shortage()
    {
        $DT_EMAIL[] = array(
            'USERNAME' => 'test',
            'MODULNAME' => 'test',
            'PRSUPNAME' => 'test',
        );
        $DT_HEADER = array(
            'PRSUPNAME' => 'test',
            'PRDEPTNAME' => 'test',
            'PRPOINVOICE' => 'test',
            'SHORTAGE_NUMBER' => 'SHORTAGE_NUMBER',
            'PRDATE' => 'test',
            'PRCURR' => 'test',
            'AMOUNT_PR' => 0,
            'AMOUNT_DIFF' => 0,
            'AMOUNT_SETLE' => 0,
            'TERBILANG' => '',
            'PRREMARK' => '',
        );
        $DT_DETAIL[] = array(
            'SEQNO' => '1',
            'GL_ACCOUNT' => '1',
            'GL_DESCRIPTION' => '1',
            'CC_NO' => '1',
            'ITEM_DESCRIPTION' => '1',
            'CURR' => 'IDR',
            'CURR_AMOUNT' => 100
        );
        $vlink = '';
        $temp_html = '<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Template</title>
            </head>
            <body>
                <div style="width: 100%;float:left">
                    <table  style="font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                        <tr>
                            <td style="padding: 3.5px;">Dear ' . $DT_EMAIL[0]['USERNAME'] . ',</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">New shortage payment requires your approval. </td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px;">Following is the request summary</td>
                        </tr>
                    </table>
                </div>
                
                <div style="width: 100%;float:left">
                    <table  style="border: 2px solid; font-size: 10pt;  border-collapse: collapse; width: 100%;">        
                        <tr>
                            <td style=" padding: 3.5px; width:10%;font-weight:bold;">Document</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style=" padding: 3.5px; width:35%;text-align: left;">: ' . $DT_EMAIL[0]['MODULNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Department</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRDEPTNAME'] . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Document No</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['SHORTAGE_NUMBER'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Date</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRDATE'] . '</td>
                        </tr>
                         <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Vendor</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRSUPNAME'] . '</td>
                        </tr>
                         <tr>
                            <td style="padding: 3.5px; font-weight:bold;">PO/Invoice</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRPOINVOICE'] . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">PR</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_PR'], 2, ',', '.') . '</td>
                        </tr>
                          <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Settlement</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_SETLE'], 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Amount</td>
                            <td style="padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRCURR'] . ' ' . number_format($DT_HEADER['AMOUNT_DIFF'] * -1, 2, ',', '.') . '</td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Says</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['TERBILANG'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        <tr>
                            <td style="padding: 3.5px; font-weight:bold;">Remark</td>
                            <td style=" padding: 3.5px; font-weight:bold;"></td>
                            <td style="padding: 3.5px; text-align: left;">: ' . $DT_HEADER['PRREMARK'] . '</td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                            <td style="padding: 3.5px;"></td>
                        </tr>
                        
                    </table>
                </div>
                
                <div style="width: 50%;float:left;">&nbsp;</div>
                
                <div style="width: 100%;float:left;">
                    <table style="border: 2px solid; font-size: 10pt; border-collapse: collapse; width: 100%;">        
                        <tr>
                        <td style="border: 2px solid; padding: 3.5px; width:4%;font-weight:bold;">No</td>
                        <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">G/L Account</td>
                        <td style="border: 2px solid; padding: 3.5px; width:27%;font-weight:bold;">G/L Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:15%;font-weight:bold;">Cost Center</td>
                        <td style="border: 2px solid; padding: 3.5px; width:27%;font-weight:bold;">Description</td>
                        <td style="border: 2px solid; padding: 3.5px; width:12%;font-weight:bold;">Amount</td>
                        </tr>
                        ';
        foreach ($DT_DETAIL as $item) {
            $temp_html .= '
                                <tr>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['SEQNO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_ACCOUNT'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['GL_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CC_NO'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['ITEM_DESCRIPTION'] . '</td>
                                    <td style="border: 2px solid; padding: 3.5px;">' . $item['CURR'] . ' ' . number_format($item['CURR_AMOUNT'], 2, ',', '.') . '</td>
                                </tr>';
        }
        $temp_html .= '
                    </table>
                </div>

                <div style="height:10px;"></div>
                
                <div class="button-container">
                    <a href="' . url('home/approve?' . $vlink) . '">
                        <button>Approve</button>
                    </a>
                    <a href="' . url('home/revise?' . $vlink) . '">
                        <button>Revise</button>
                    </a>
                </div>
                <div>&nbsp;</div>
                ';

        print($temp_html);
    }

    public function approve(Request $request)
    {
        try {
            // Get the current URL
            $url = $request->fullUrl();
            $query_string = $request->getQueryString();

            // Decrypt parameter
            $param = Crypt::decrypt(urldecode($query_string));

            // Approve data
            $data = Mby_email::approveData($param); // Adjust based on your model method
            $hasil = json_decode($data, true)[0];

            // Return view with data
            return view('view_approval', $hasil);
        } catch (Exception $e) {
            Log::error($e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan: ' . $e->getMessage()], 500);
        }
    }

    public function reviseProcess(Request $request)
    {
        try {
            // Get the current URL
            $url = $request->fullUrl();
            $query_string = $request->getQueryString();

            // Decrypt parameter
            $param = Crypt::decrypt(urldecode($query_string));
            $remark = $request->input('remark');

            $setdata = [
                'param' => $param,
                'remark' => $remark,
            ];

            // Revise data
            $data = Mby_email::reviseData($setdata); // Adjust based on your model method
            $hasil = json_decode($data, true)[0];

            // Return view with data
            return view('view_approval', $hasil);
        } catch (Exception $e) {
            Log::error($e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan: ' . $e->getMessage()], 500);
        }
    }

    public function revise(Request $request)
    {
        // Get the current URL
        $url = $request->fullUrl();
        $query_string = $request->getQueryString();

        // Decrypt parameter
        $param = Crypt::decrypt(urldecode($query_string));
        $data = [
            'link' => $query_string,
            'data' => json_decode($param, true)[0],
        ];

        // Return view with data
        return view('view_revise', $data);
    }

    function getlink($data)
    {
        try {
            $vdata = json_encode($data);

            if ($vdata !== false) {
                $encrypted_param = Crypt::encryptString($vdata);
                return urlencode($encrypted_param);
            } else {
                return null;
            }
        } catch (Exception $e) {
            // Menyimpan pesan kesalahan dalam log
            Log::error($e->getMessage());
            echo "Terjadi kesalahan: " . $e->getMessage();
        }
    }
}
