<?php

namespace App\Models;

use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

use Box\Spout\Writer\Common\Creator\WriterEntityFactory;

class Mmvendor extends Model
{
    public static function read($param)
    {
        switch ($param['module']) {
            case 'read_data':
                return self::read_data($param);
            default:
                return false;
        }
    }


    public static function read_data($param)
    {
        $query = DB::table("MSUPPLIER")->select("*");

        if (array_key_exists('keywhere', $param)) {
            $keyval = json_decode($param['keywhere'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], $val['value']);
            }
        }

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                $query->where($val['property'], 'LIKE', '%' . $val['value'] . '%');
            }
        }

        $count = $query->count();

        if (array_key_exists('limit', $param)) {
            $query->limit($param['limit'])->offset($param['start']);
        }

        if (array_key_exists('sort', $param)) {
            $keyval = json_decode($param['sort'], true);
            foreach ($keyval as $val) {
                $query->orderBy($val['property'], $val['direction']);
            }
        }

        $rows = $query->get();
        return json_encode([
            'TotalRows' => $count,
            'Rows' => $rows
        ]);
    }

    public static function create($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = array_filter([
            'SUPCODE' => $vdata['SUPCODE'],
            'SUPNAME' => $vdata['SUPNAME'],
            'SUPSNAME' => $vdata['SUPSNAME'],
            'SUPADDRESS' => $vdata['SUPADDRESS'],
            'SUPCITY' => $vdata['SUPCITY'],
            'SUPCOUNTRY' => $vdata['SUPCOUNTRY'],
            'SUPNPWP' => $vdata['SUPNPWP'],
            'SUPCODEAREA' => $vdata['SUPCODEAREA'],
            'SUPPOSTCODE' => $vdata['SUPPOSTCODE'],
            'SUPCONTACT' => $vdata['SUPCONTACT'],
            'SUPEMAIL' => $vdata['SUPEMAIL'],
            'SUPPHONE1' => $vdata['SUPPHONE1'],
            'SUPPHONE2' => $vdata['SUPPHONE2'],
            'SYSCREATEUSER' => $param['VUSERNAME'],
            'SYSCREATEDATE' => Date::now() // Menggunakan fungsi Date::now() untuk tanggal
        ]);
        $isExist =  DB::table('MSUPPLIER')->where("SUPCODE", $vdata['SUPCODE'])->first();
        if ($isExist) {
            DB::table('MSUPPLIER')
            ->where("SUPCODE", $vdata['SUPCODE'])
            ->update(array_filter($field));
            return json_encode([
                'success' => 'true',
                'message' => 'Kode sudah ada, deskripsi berhasil diubah'
            ]);
        }
        $inserted = DB::table("MSUPPLIER")->insert($field);

        return json_encode(['success' => $inserted ? 'true' : 'false',
            'message' => $inserted ? 'Insert Data Success' : 'Insert Data Failed'
        ]);
    }

    public static function updateven($param)
    {
        $vdata = json_decode($param['data'], true);
        $field = array_filter([
            'SUPCODE' => $vdata['SUPCODE'],
            'SUPNAME' => $vdata['SUPNAME'],
            'SUPSNAME' => $vdata['SUPSNAME'],
            'SUPADDRESS' => $vdata['SUPADDRESS'],
            'SUPCITY' => $vdata['SUPCITY'],
            'SUPCOUNTRY' => $vdata['SUPCOUNTRY'],
            'SUPNPWP' => $vdata['SUPNPWP'],
            'SUPCODEAREA' => $vdata['SUPCODEAREA'],
            'SUPPOSTCODE' => $vdata['SUPPOSTCODE'],
            'SUPCONTACT' => $vdata['SUPCONTACT'],
            'SUPEMAIL' => $vdata['SUPEMAIL'],
            'SUPPHONE1' => $vdata['SUPPHONE1'],
            'SUPPHONE2' => $vdata['SUPPHONE2'],
            'SYSUPDATEUSER' => $param['VUSERNAME'],
            'SYSUPDATEDATE' => Date::now() // Menggunakan fungsi Date::now() untuk tanggal
        ]);

        $updated = DB::table("MSUPPLIER")->where('SUPID', $vdata['SUPID'])->update($field);

        return json_encode(['success' => $updated ? 'true' : 'false',
            'message' => $updated ? 'Update Data Success' : 'Update Data Failed'
        ]);
    }

    public static function edit($param)
    {
        $vdata = $param['data'];
        $row = DB::table("MSUPPLIER")->where('SUPID', $vdata['SUPID'])->first();

        return json_encode(['success' => 'true',
            'message' => 'Data Displayed',
            'data' => $row
        ]);
    }

    public static function deleteven($param)
    {
        $vdata = json_decode($param['data'], true);

        $deleted = DB::table("MSUPPLIER")->where('SUPID', $vdata)->delete();

        return json_encode(['success' => $deleted ? 'true' : 'false',
            'message' => $deleted ? 'Delete Data Success' : 'Delete Data Failed'
        ]);
    }

    public static function download_file($param)
    {
        $varlike = '';
        $arr_field = [
            'SUPCODE' => 'SUPCODE',
            'SUPSNAME' => 'SUPSNAME',
            'SUPNAME' => 'SUPNAME',
            'SUPADDRESS' => 'SUPADDRESS',
            'SUPPHONE1' => 'SUPPHONE1',
            'SUPPHONE2' => 'SUPPHONE2',
            'SUPCITY' => 'SUPCITY',
            'SUPCOUNTRY' => 'SUPCOUNTRY',
            'SUPCODEAREA' => 'SUPCODEAREA',
            'SUPPOSTCODE' => 'SUPPOSTCODE',
            'SUPNPWP' => 'SUPNPWP',
            'SUPCONTACT' => 'SUPCONTACT',
            'SUPEMAIL' => 'SUPEMAIL',
            'SYSCREATEUSER' => 'SYSCREATEUSER',
            'SYSCREATEDATE' => 'SYSCREATEDATE',
            'SYSUPDATEUSER' => 'SYSUPDATEUSER',
            'SYSUPDATEDATE' => 'SYSUPDATEDATE'
        ];

        if (array_key_exists('filter', $param)) {
            $keyval = json_decode($param['filter'], true);
            foreach ($keyval as $val) {
                if (array_key_exists($val['property'], $arr_field)) {
                    $varlike .= " AND " . $arr_field[$val['property']] . " LIKE '%" . $val['value'] . "%'";
                }
            }
        }

        $SQL = "
        SELECT
        SUPCODE, SUPSNAME, SUPNAME, SUPADDRESS, SUPPHONE1, SUPPHONE2, SUPCITY, SUPCOUNTRY, SUPCODEAREA, SUPPOSTCODE, SUPNPWP, SUPCONTACT, SUPEMAIL, SYSCREATEUSER, SYSCREATEDATE, SYSUPDATEUSER, SYSUPDATEDATE
        FROM MSUPPLIER
        WHERE 1=1
        " . $varlike;

        $dateTime = new \DateTime();
        $vfilename = 'download_vendor_supplier_' . $dateTime->format('Y_m_d_H_i_s') . '.xlsx';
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
