<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use Box\Spout\Writer\Common\Creator\WriterEntityFactory;

class Mcp_approve_user extends Model
{
    public static function read($param)
    {
        switch ($param["method"]) {
            case "read_data":
                return self::read_data($param);
            case "read_approval_pr":
                return self::read_approval_pr($param);
            case "read_approval_st":
                return self::read_approval_st($param);
            case "read_approval_receipt":
                return self::read_approval_receipt($param);
            case "read_approval_shortage":
                return self::read_approval_shortage($param);
            default:
                return false;
        }
    }

    public static function read_approval_pr($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "PR", "USERLOGIN" => $vdata['USERLOGIN']]);


        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
    public static function read_approval_st($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "SETTLEMENT", "USERLOGIN" => $vdata['USERLOGIN']]);

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
    public static function read_approval_receipt($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
        ->select("A.*")
        ->where(["MODULNAME" => "RECEIPT", "USERLOGIN" => $vdata['USERLOGIN']]);

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
    public static function read_approval_shortage($param)
    {
        $vdata = json_decode($param['vdata'] ?? "{}", true);
        $query = DB::table("VW_APPROVAL as A")
            ->select("A.*")
            ->where(["MODULNAME" => "SHORTAGE", "USERLOGIN" => $vdata['USERLOGIN']]);

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
    public static function read_data($param)
    {
        $query = DB::table("CPUSER as A")
            ->select([
                "A.*",
                "B.DEPTCODE",
                "B.DEPTNAME"
            ])
            ->leftJoin('VW_DEPARTMENT as B', function ($join) use ($param) {
                $join->on('A.USERDEPT', '=', 'B.DEPTCODE');
            })
            ->whereIn("A.USERGROUP", ['GROUP_APPROVE', 'GROUP_SECTION']);

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                $query->whereRaw("{$val['property']} LIKE ?", ["%" . strtoupper($val['value']) . "%"]);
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
    public static function process_data($param)
    {
        $SQL_CALLSP = "EXEC SP_PROCESS_CP_APPROVE_USER
        @VUSERLOGIN=?,
        @VMODULE=?,
        @VDATA=?
        ";
        $data = [
            $param['VUSERLOGIN'] ?? "",
            $param['module'] ?? "",
            $param['vdata'] ?? '{}'
        ];
        $result = DB::select($SQL_CALLSP, $data);
        return json_encode($result);
    }
    public static function download_file($param)
    {

        $varlike = '';
        $arr_field = array(
            'USERLOGIN' => 'USERLOGIN',
            'USERNAME' => 'USERNAME',
            'USERGROUP' => 'USERGROUP',
            'USEREMAIL' => 'USEREMAIL',
            'USERDEPT' => 'USERDEPT',
            'USERACTIVE' => 'USERACTIVE'
        );

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $key => $val) {
                //$this->db->like(array_search($val['property'],$arr_field),$val['value']);
                $varlike = $varlike . " AND " . array_search($val['property'], $arr_field) . " like '%" . $val['value'] . "%'";
            }
        }

        $SQL = "
        SELECT USERLOGIN,USERNAME,USERGROUP,USEREMAIL,USERDEPT,USERACTIVE
        FROM CPUSER WHERE USERGROUP IN ('GROUP_APPROVE','GROUP_SECTION')
        " . $varlike . "
        ";

        $dateTime = new \DateTime();
        $vfilename = 'download_approve_by_user_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
        $directoryPath = base_path('z_download');

        if (!is_dir($directoryPath)) {
            mkdir($directoryPath, 0775, true);
        }

        $filepath = $directoryPath . '/' . $vfilename;

        $rows = DB::select($SQL);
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
