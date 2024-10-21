<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB; // Import DB facade
use App\Models\Mconfigkey; // Import Mconfigkey model

class Mauth extends Model
{
    protected $table = 'your_table_name'; // Specify your table name if needed

    public function main($param)
    {
        $vform = $param["data"];
        $SQL_CALLSP = "EXEC SP_USERLOGIN
            @VUSERNAME=?,
            @VUSERPASSWORD=?";

        // Use the DB facade for raw queries
        $result = DB::select($SQL_CALLSP, [
            $vform["username"],
            $vform["password"]
        ]);

        // Assuming $result returns an array of results
        $row = !empty($result) ? (array)$result[0] : []; // Get the first result as an associative array

        if (!empty($row) && $row['success'] === 'true') {
            $vprofile = json_decode($row['base_profile'], true);

            // Create an instance of Mconfigkey and get the token
            $configKeyModel = new Mconfigkey();
            $gtoken = $configKeyModel->getToken($vprofile[0]);

            $row['token'] = $gtoken;
        }

        unset($row["base_profile"]);

        return response()->json($row); // Return JSON response directly
    }
}
