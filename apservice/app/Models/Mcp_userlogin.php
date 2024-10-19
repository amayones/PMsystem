<?php
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
require_once FCPATH . '../vendor/autoload.php';
class Mcp_userlogin extends Model
{
    function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return $this->read_data($param);
                break;

            default:
                return false;
        }
    }
    function read_data($param){

        $this->load->database();
        $this->db->select("
        A.*,
        B.DEPTCODE,
        B.DEPTNAME


            ", false);
        $this->db->from("CPUSER A");
        $this->db->join("VW_DEPARTMENT B","A.USERDEPT = B.DEPTCODE","left");


        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $this->db->like($val['property'], $val['value']);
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
    function process_data($param){
        $this->load->database();
        $SQL_CALLSP = "EXEC SP_PROCESS_CP_USERLOGIN
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?
        ";
        $data = array(
            '@VUSERLOGIN' =>  $param['VUSERLOGIN'] ?? "",
            '@VMODULE' =>  $param['module'] ?? "",
            '@VDATA' =>  $param['vdata'] ?? '{}'
        );
        $result = $this->db->query($SQL_CALLSP, $data);
        $rows = $result->result_array();
        return json_encode($rows);
    }
    function download_file($param)
    {

        $varlike = '';
        $arr_field = array(
            'USERGROUP' => 'USERGROUP',
            'USERLOGIN' => 'USERLOGIN',
            'USERNAME' => 'USERNAME',
            'DEPTCODE' => 'DEPTCODE',
            'DEPTNAME' => 'DEPTNAME',
            'USEREMAIL' => 'USEREMAIL',
            'USERACTIVE' => 'USERACTIVE'
        );

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                //$this->db->like(array_search($val['property'],$arr_field),$val['value']);
                $varlike = $varlike . " AND " . array_search($val['property'], $arr_field) . " like '%" . $val['value'] . "%'";
            }
        }

        $this->load->database();
        $SQL = "
        SELECT
        A.USERGROUP,A.USERLOGIN,A.USERNAME,A.USEREMAIL,A.USERACTIVE,
        B.DEPTCODE,B.DEPTNAME
        FROM CPUSER A
        LEFT JOIN VW_DEPARTMENT B ON A.USERDEPT = B.DEPTCODE
        WHERE DEFID<>''
        " . $varlike . "
        ";
        $query = $this->db->query($SQL);
        $rows = $query->result_array();

        $spreadsheet = new Spreadsheet();
        $worksheet = $spreadsheet->getActiveSheet();

        //nama kolom dari hasil Query
        $header = $query->field_data();

        // Buat header kolom berdasarkan metadata
        $columnIndex = 1;
        foreach ($header as $field) {
            $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
            $worksheet->setCellValue($columnLetter . '1', $field->name);
            $columnIndex++;
        }

        // Isi data mulai dari baris ke-2
        $rowIndex = 2;
        foreach ($rows as $row) {
            $columnIndex = 1;
            foreach ($row as $cell) {
                $columnLetter = Coordinate::stringFromColumnIndex($columnIndex);
                $worksheet->setCellValue($columnLetter . $rowIndex, $cell);
                $columnIndex++;
            }
            $rowIndex++;
        }

        // Save the modified template as a new file
        $date   = new DateTime();
        $vfilename = "download_user_login_" . $date->format('Y_m_d_H_i_s') . ".xlsx";
        $outputFilePath = FCPATH  . '../z_download/' . $vfilename;
        $writer = new Xlsx($spreadsheet);
        $writer->save($outputFilePath);

        $hasil = array(
            'success' => "true",
            'remark' => 'File Download',
            'filename' => 'z_download/' . $vfilename
        );
        $val  = json_encode($hasil);
        return $val;
    }
}
