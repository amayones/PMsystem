<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mbranch
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                A.ID,
                A.KODE_COMPANY,
                A.KODE,
                A.NAMA_BRANCH,
                A.ALAMAT,
                A.KOTA,
                A.PROVINSI,
                A.KODEPOS,
                A.PHONE,
                A.EMAIL,
                A.ISACTIVE
            FROM M_BRANCH A
            WHERE 1 = 1
        ";

        $bindings = [];

        $sql = self::applyFilter($sql, $bindings, $param);
        $sql .= " ORDER BY A.KODE_COMPANY, A.KODE";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_company($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_COMPANY
            FROM M_COMPANY A
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $result = DB::select("
            SELECT
                A.ID,
                A.KODE_COMPANY,
                A.KODE,
                A.NAMA_BRANCH,
                A.ALAMAT,
                A.KOTA,
                A.PROVINSI,
                A.KODEPOS,
                A.PHONE,
                A.EMAIL,
                A.ISACTIVE
            FROM M_BRANCH A
            WHERE A.ID = ?
        ", [$ID]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data Branch tidak ditemukan.',
            ]);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'           => $row->ID,
                'KODE_COMPANY' => $row->KODE_COMPANY,
                'KODE'         => $row->KODE,
                'NAMA_BRANCH'  => $row->NAMA_BRANCH,
                'ALAMAT'       => $row->ALAMAT,
                'KOTA'         => $row->KOTA,
                'PROVINSI'     => $row->PROVINSI,
                'KODEPOS'      => $row->KODEPOS,
                'PHONE'        => $row->PHONE,
                'EMAIL'        => $row->EMAIL,
                'ISACTIVE'     => $row->ISACTIVE,
            ],
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA     NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)  = :userlogin;

        DECLARE
            @KODE         VARCHAR(20),
            @KODE_COMPANY VARCHAR(20),
            @NAMA_BRANCH  VARCHAR(200),
            @ALAMAT       VARCHAR(500),
            @KOTA         VARCHAR(100),
            @PROVINSI     VARCHAR(100),
            @KODEPOS      VARCHAR(10),
            @PHONE        VARCHAR(50),
            @EMAIL        VARCHAR(150),
            @ISACTIVE     VARCHAR(3),
            @SEQ          INT;

        SELECT
            @KODE_COMPANY = KODE_COMPANY,
            @NAMA_BRANCH  = NAMA_BRANCH,
            @ALAMAT       = ALAMAT,
            @KOTA         = KOTA,
            @PROVINSI     = PROVINSI,
            @KODEPOS      = KODEPOS,
            @PHONE        = PHONE,
            @EMAIL        = EMAIL,
            @ISACTIVE     = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            KODE_COMPANY VARCHAR(20),
            NAMA_BRANCH  VARCHAR(200),
            ALAMAT       VARCHAR(500),
            KOTA         VARCHAR(100),
            PROVINSI     VARCHAR(100),
            KODEPOS      VARCHAR(10),
            PHONE        VARCHAR(50),
            EMAIL        VARCHAR(150),
            ISACTIVE     VARCHAR(3)
        );

        SELECT @SEQ = ISNULL(MAX(CAST(SUBSTRING(KODE, 4, LEN(KODE)) AS INT)), 0) + 1 FROM M_BRANCH WHERE KODE LIKE 'BRC%';
        SET @KODE = 'BRC' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        IF ISNULL(@KODEPOS, '') <> '' AND PATINDEX('%[^0-9]%', @KODEPOS) > 0
        BEGIN
            SELECT
                'false' AS success,
                'Kode Pos hanya boleh angka.' AS message;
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

            INSERT INTO M_BRANCH
            (
                KODE_COMPANY,
                KODE,
                NAMA_BRANCH,
                ALAMAT,
                KOTA,
                PROVINSI,
                KODEPOS,
                PHONE,
                EMAIL,
                ISACTIVE,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE_COMPANY,
                @KODE,
                @NAMA_BRANCH,
                @ALAMAT,
                @KOTA,
                @PROVINSI,
                @KODEPOS,
                @PHONE,
                @EMAIL,
                @ISACTIVE,
                @VUSERLOGIN,
                GETDATE()
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data Branch berhasil disimpan.' AS message;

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

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @ID           BIGINT,
            @KODE_COMPANY VARCHAR(20),
            @KODE         VARCHAR(20),
            @NAMA_BRANCH  VARCHAR(200),
            @ALAMAT       VARCHAR(500),
            @KOTA         VARCHAR(100),
            @PROVINSI     VARCHAR(100),
            @KODEPOS      VARCHAR(10),
            @PHONE        VARCHAR(50),
            @EMAIL        VARCHAR(150),
            @ISACTIVE     VARCHAR(3);

        SELECT
            @ID           = ID,
            @KODE_COMPANY = KODE_COMPANY,
            @KODE         = KODE,
            @NAMA_BRANCH  = NAMA_BRANCH,
            @ALAMAT       = ALAMAT,
            @KOTA         = KOTA,
            @PROVINSI     = PROVINSI,
            @KODEPOS      = KODEPOS,
            @PHONE        = PHONE,
            @EMAIL        = EMAIL,
            @ISACTIVE     = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID           BIGINT,
            KODE_COMPANY VARCHAR(20),
            KODE         VARCHAR(20),
            NAMA_BRANCH  VARCHAR(200),
            ALAMAT       VARCHAR(500),
            KOTA         VARCHAR(100),
            PROVINSI     VARCHAR(100),
            KODEPOS      VARCHAR(10),
            PHONE        VARCHAR(50),
            EMAIL        VARCHAR(150),
            ISACTIVE     VARCHAR(3)
        );

        IF EXISTS
        (
            SELECT 1 FROM M_BRANCH
            WHERE KODE_COMPANY = @KODE_COMPANY AND KODE = @KODE AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Branch sudah digunakan untuk Company ini.' AS message;
            RETURN;
        END

        IF ISNULL(@KODEPOS, '') <> '' AND PATINDEX('%[^0-9]%', @KODEPOS) > 0
        BEGIN
            SELECT
                'false' AS success,
                'Kode Pos hanya boleh angka.' AS message;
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

            UPDATE M_BRANCH SET
                KODE_COMPANY  = @KODE_COMPANY,
                KODE          = @KODE,
                NAMA_BRANCH   = @NAMA_BRANCH,
                ALAMAT        = @ALAMAT,
                KOTA          = @KOTA,
                PROVINSI      = @PROVINSI,
                KODEPOS       = @KODEPOS,
                PHONE         = @PHONE,
                EMAIL         = @EMAIL,
                ISACTIVE      = @ISACTIVE,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data Branch tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data Branch berhasil diupdate.' AS message;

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

        DECLARE @ID BIGINT = :ID;

        BEGIN TRY

            BEGIN TRAN;

            IF NOT EXISTS
            (
                SELECT 1 FROM M_BRANCH WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Branch tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @KODE VARCHAR(30);
            SELECT @KODE = KODE FROM M_BRANCH WHERE ID = @ID;

            DELETE FROM M_EMPLOYEE_SKILL WHERE EMPLOYEEID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM M_EMPLOYEE_TECHNOLOGY WHERE EMPLOYEEID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM M_PROJECT_ASSIGNMENT WHERE EMPLOYEEID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM T_TASK_ASSIGNMENT WHERE EMPLOYEEID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM T_BUG_REPORT WHERE REPORTERID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM T_BUG_VERIFICATION WHERE VERIFIERID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM T_TESTING_RESULT WHERE TESTERID IN (SELECT ID FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM CPUSER WHERE USERLOGIN IN (SELECT NIK FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE);
            DELETE FROM M_EMPLOYEE WHERE KODE_BRANCH = @KODE;

            DELETE FROM M_BRANCH WHERE ID = @ID;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Branch berhasil dihapus.' AS message;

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

    public static function applyFilter($sql, &$bindings, $param, $columnMap = [])
    {
        $filterRaw = isset($param['filter']) ? $param['filter'] : (isset($param['vfilter']) ? $param['vfilter'] : null);
        if (!empty($filterRaw)) {
            $filters = is_string($filterRaw) ? json_decode($filterRaw, true) : $filterRaw;
            if (is_array($filters)) {
                foreach ($filters as $f) {
                    $prop = isset($f['property']) ? trim($f['property']) : '';
                    $val  = isset($f['value']) ? trim($f['value']) : '';
                    if ($prop !== '' && $val !== '') {
                        $col = isset($columnMap[$prop]) ? $columnMap[$prop] : $prop;
                        if (preg_match('/^[a-zA-Z0-9_\.]+$/', $col)) {
                            $sql .= " AND " . $col . " LIKE ?";
                            $bindings[] = '%' . $val . '%';
                        }
                    }
                }
            }
        }
        return $sql;
    }
}
