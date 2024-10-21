<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Mcron extends Model
{
    public function check_email()
    {
        $SQL_CLOSING = "
            WITH TBL_PR AS (
                SELECT DISTINCT PRNUMBER 
                FROM PAYMENT_REQUEST A 
                WHERE A.PRSTATUS = 'POSTING'
            ),
            TBL_CHECK AS (
                SELECT DISTINCT A.PRNUMBER 
                FROM TBL_PR A 
                LEFT JOIN VW_CHECK_APPROVAL_PR B ON A.PRNUMBER = B.PRNUMBER
                WHERE B.PRNUMBER IS NULL
            )
            SELECT TOP 1 A.PRNUMBER 
            FROM TBL_CHECK A 
            LEFT JOIN SEND_EMAIL B ON A.PRNUMBER = B.DOKNUMBER AND B.MODULNAME = 'CLOSING'
            WHERE B.DOKNUMBER IS NULL;
        ";

        $vprNumber = DB::selectOne($SQL_CLOSING);

        if ($vprNumber) {
            $SQL_INSERT = "
                INSERT INTO SEND_EMAIL(MODULNAME, DEPTNAME, DOKNUMBER, EMAILTO, USERNAME, COLAPPROVE)
                SELECT
                    'CLOSING' AS MODULNAME,
                    A.PRDEPTNAME,
                    A.PRNUMBER,
                    C.USEREMAIL,
                    C.USERNAME,
                    'CLOSING'
                FROM PAYMENT_REQUEST A 
                LEFT JOIN CPUSER C ON C.USERACTIVE = 'YES' AND A.SYSCREATEUSER = C.USERNAME
                WHERE A.PRNUMBER = :prNumber;
            ";

            // Insert data using parameter binding
            DB::insert($SQL_INSERT, ['prNumber' => $vprNumber->PRNUMBER]);
        }

        // Execute the stored procedure
        $SQL = "EXEC SP_SEND_EMAIL";
        $result = DB::select($SQL);

        return json_encode($result);
    }
}
