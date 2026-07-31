<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mclient
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case "read_by_category":
                return self::read_by_category($params);
            default:
                return false;
        }
    }

    public static function read_by_category($param)
    {
        $KODE_CATEGORY = isset($param['KODE_CATEGORY']) ? $param['KODE_CATEGORY'] : null;

        if (empty($KODE_CATEGORY)) {
            return json_encode(['success' => 'false', 'message' => 'KODE_CATEGORY tidak ditemukan.']);
        }

        $query = "
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_CLIENT,
                A.ALAMAT,
                A.CONTACT,
                A.PHONE,
                A.EMAIL,
                A.KODE_CATEGORY,
                B.NAMA_CATEGORY,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_CLIENT A
            LEFT JOIN M_CLIENT_CATEGORY B ON B.KODE = A.KODE_CATEGORY
            WHERE A.KODE_CATEGORY = ?
        ";

        $bindings = [$KODE_CATEGORY];

        $filterRaw = isset($param['filter']) ? $param['filter'] : (isset($param['vfilter']) ? $param['vfilter'] : null);
        if (!empty($filterRaw)) {
            $filters = is_string($filterRaw) ? json_decode($filterRaw, true) : $filterRaw;
            if (is_array($filters)) {
                $columnMap = [
                    'KODE'          => 'A.KODE',
                    'NAMA_CLIENT'   => 'A.NAMA_CLIENT',
                    'ALAMAT'        => 'A.ALAMAT',
                    'CONTACT'       => 'A.CONTACT',
                    'PHONE'         => 'A.PHONE',
                    'EMAIL'         => 'A.EMAIL',
                    'NAMA_CATEGORY' => 'B.NAMA_CATEGORY',
                ];
                foreach ($filters as $f) {
                    $prop = isset($f['property']) ? trim($f['property']) : '';
                    $val  = isset($f['value']) ? trim($f['value']) : '';
                    if ($prop !== '' && $val !== '') {
                        $col = isset($columnMap[$prop]) ? $columnMap[$prop] : $prop;
                        if (preg_match('/^[a-zA-Z0-9_\.]+$/', $col)) {
                            $query .= " AND " . $col . " LIKE ?";
                            $bindings[] = '%' . $val . '%';
                        }
                    }
                }
            }
        }

        $query .= " ORDER BY A.KODE";

        $result = DB::select($query, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $header = DB::table('M_CLIENT AS A')
            ->leftJoin('M_CLIENT_CATEGORY AS B', 'B.KODE', '=', 'A.KODE_CATEGORY')
            ->where('A.ID', $ID)
            ->select('A.*', 'B.NAMA_CATEGORY')
            ->first();

        if (!$header) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data client tidak ditemukan.',
            ]);
        }

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'            => $header->ID,
                'KODE'          => $header->KODE,
                'NAMA_CLIENT'   => $header->NAMA_CLIENT,
                'ALAMAT'        => $header->ALAMAT,
                'CONTACT'       => $header->CONTACT,
                'PHONE'         => $header->PHONE,
                'EMAIL'         => $header->EMAIL,
                'KODE_CATEGORY' => $header->KODE_CATEGORY,
                'NAMA_CATEGORY' => $header->NAMA_CATEGORY,
            ],
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @KODE          VARCHAR(50),
            @NAMA_CLIENT   VARCHAR(200),
            @ALAMAT        VARCHAR(500),
            @CONTACT       VARCHAR(100),
            @PHONE         VARCHAR(50),
            @EMAIL         VARCHAR(100),
            @KODE_CATEGORY VARCHAR(50),
            @SEQ           INT;

        SELECT
            @NAMA_CLIENT   = NAMA_CLIENT,
            @ALAMAT        = ALAMAT,
            @CONTACT       = CONTACT,
            @PHONE         = PHONE,
            @EMAIL         = EMAIL,
            @KODE_CATEGORY = KODE_CATEGORY
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_CLIENT   VARCHAR(200),
            ALAMAT        VARCHAR(500),
            CONTACT       VARCHAR(100),
            PHONE         VARCHAR(50),
            EMAIL         VARCHAR(100),
            KODE_CATEGORY VARCHAR(50)
        );

        SELECT @SEQ = ISNULL(MAX(TRY_CAST(SUBSTRING(KODE, 4, LEN(KODE)) AS INT)), 0) + 1 FROM M_CLIENT WHERE KODE LIKE 'CLI%';
        SET @KODE = 'CLI' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        IF ISNULL(@PHONE, '') <> '' AND PATINDEX('%[^0-9]%', @PHONE) > 0
        BEGIN
            SELECT
                'false' AS success,
                'Phone hanya boleh angka.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_CLIENT
            (
                KODE,
                NAMA_CLIENT,
                ALAMAT,
                CONTACT,
                PHONE,
                EMAIL,
                KODE_CATEGORY,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_CLIENT,
                @ALAMAT,
                @CONTACT,
                @PHONE,
                @EMAIL,
                @KODE_CATEGORY,
                @VUSERLOGIN,
                GETDATE()
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data berhasil disimpan.' AS message;

        END TRY
        BEGIN CATCH

            IF XACT_STATE() <> 0
                ROLLBACK;

            SELECT
                'false' AS success,
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50) = :userlogin;

        DECLARE
            @ID            INT,
            @KODE          VARCHAR(50),
            @NAMA_CLIENT   VARCHAR(200),
            @ALAMAT        VARCHAR(500),
            @CONTACT       VARCHAR(100),
            @PHONE         VARCHAR(50),
            @EMAIL         VARCHAR(100),
            @KODE_CATEGORY VARCHAR(50);

        SELECT
            @ID            = ID,
            @KODE          = KODE,
            @NAMA_CLIENT   = NAMA_CLIENT,
            @ALAMAT        = ALAMAT,
            @CONTACT       = CONTACT,
            @PHONE         = PHONE,
            @EMAIL         = EMAIL,
            @KODE_CATEGORY = KODE_CATEGORY
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID            INT,
            KODE          VARCHAR(50),
            NAMA_CLIENT   VARCHAR(200),
            ALAMAT        VARCHAR(500),
            CONTACT       VARCHAR(100),
            PHONE         VARCHAR(50),
            EMAIL         VARCHAR(100),
            KODE_CATEGORY VARCHAR(50)
        );

        IF EXISTS
        (
            SELECT 1
            FROM M_CLIENT
            WHERE KODE = @KODE
            AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Client sudah digunakan.' AS message;
            RETURN;
        END

        IF ISNULL(@PHONE, '') <> '' AND PATINDEX('%[^0-9]%', @PHONE) > 0
        BEGIN
            SELECT
                'false' AS success,
                'Phone hanya boleh angka.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE M_CLIENT
            SET
                KODE          = @KODE,
                NAMA_CLIENT   = @NAMA_CLIENT,
                ALAMAT        = @ALAMAT,
                CONTACT       = @CONTACT,
                PHONE         = @PHONE,
                EMAIL         = @EMAIL,
                KODE_CATEGORY = @KODE_CATEGORY,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data berhasil diupdate.' AS message;

        END TRY
        BEGIN CATCH

            IF XACT_STATE() <> 0
                ROLLBACK;

            SELECT
                'false' AS success,
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'vdata'     => $vdata,
            'userlogin' => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_delete($param)
    {
        $ID = $param['ID'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @ID INT = :ID;

        BEGIN TRY

            BEGIN TRAN;

            IF NOT EXISTS
            (
                SELECT 1
                FROM M_CLIENT
                WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Client tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @KODE VARCHAR(30);
            SELECT @KODE = KODE FROM M_CLIENT WHERE ID = @ID;

            DELETE FROM T_PAYMENT WHERE INVOICEID IN (SELECT ID FROM T_INVOICE WHERE BUDGETID IN (SELECT ID FROM M_PROJECT_BUDGET WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_INVOICE WHERE BUDGETID IN (SELECT ID FROM M_PROJECT_BUDGET WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE));
            DELETE FROM M_PROJECT_BUDGET WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM M_PROJECT_ASSIGNMENT WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID IN (SELECT ID FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE))));
            DELETE FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_TESTING_RESULT WHERE TESTCASEID IN (SELECT ID FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE))));
            DELETE FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_WORK_LOG WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_UPDATE_PROGRESS WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_ATTACHMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_TASK_ASSIGNMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE)));
            DELETE FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE));
            DELETE FROM T_PROJECT_SCHEDULE WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM T_ISSUE_TRACKING WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM T_PROJECT_CLOSING WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM T_PROJECT_PROGRESS WHERE PROJECTID IN (SELECT ID FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE);
            DELETE FROM M_PROJECT WHERE CLIENTID = @ID OR KODE_CLIENT = @KODE;

            DELETE FROM M_CLIENT WHERE ID = @ID;

            COMMIT;

            SELECT
                'true' AS success,
                'Data berhasil dihapus.' AS message;

        END TRY
        BEGIN CATCH

            IF XACT_STATE() <> 0
                ROLLBACK;

            SELECT
                'false' AS success,
                'Error : ' + ERROR_MESSAGE() AS message;

        END CATCH;
        SQL;

        $result = DB::select($NSQL, [
            'ID' => $ID,
        ]);

        return json_encode([$result[0]]);
    }
}
