<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Memployee
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_company':
                return self::read_company($params);
            case 'read_branch':
                return self::read_branch($params);
            case 'read_skill':
                return self::read_skill($params);
            case 'read_technology':
                return self::read_technology($params);
            case 'read_department':
                return self::read_department($params);
            case 'proses_insert':
                return self::proses_insert($params);
            case 'proses_edit':
                return self::proses_edit($params);
            case 'proses_delete':
                return self::proses_delete($params);
            default:
                return false;
        }
    }

    public static function read_data($param)
    {
        $sql = "
            SELECT
                A.ID,
                A.NIK,
                A.NAMA_EMPLOYEE,
                A.EMAIL,
                A.PHONE,
                A.JABATAN,
                A.KODE_COMPANY,
                A.KODE_BRANCH,
                A.TANGGAL_MASUK,
                A.ISACTIVE,
                C.USERGROUP,
                C.USERDEPT,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_EMPLOYEE A
            LEFT JOIN CPUSER C ON C.USERLOGIN = A.NIK
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'NIK'           => 'A.NIK',
            'NAMA_EMPLOYEE' => 'A.NAMA_EMPLOYEE',
            'EMAIL'         => 'A.EMAIL',
            'PHONE'         => 'A.PHONE',
            'JABATAN'        => 'A.JABATAN',
            'USERGROUP'     => 'C.USERGROUP',
            'USERDEPT'      => 'C.USERDEPT',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY A.NIK";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_detail($param)
    {
        $ID = $param['ID'];

        $result = DB::select('
            SELECT
                A.ID,
                A.NIK,
                A.NAMA_EMPLOYEE,
                A.EMAIL,
                A.PHONE,
                A.JABATAN,
                A.KODE_COMPANY,
                A.KODE_BRANCH,
                A.TANGGAL_MASUK,
                A.ISACTIVE,
                C.USERGROUP,
                C.USERDEPT
            FROM M_EMPLOYEE A
            LEFT JOIN CPUSER C ON C.USERLOGIN = A.NIK
            WHERE A.ID = ?
        ', [$ID]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data Employee tidak ditemukan.',
            ]);
        }

        $row = $result[0];

        $vskill = DB::select('
            SELECT
                B.KODE_SKILL,
                S.NAMA_SKILL,
                S.KATEGORI
            FROM M_EMPLOYEE_SKILL B
            LEFT JOIN M_SKILL S ON S.KODE = B.KODE_SKILL
            WHERE B.EMPLOYEEID = ?
        ', [$ID]);

        $vtechnology = DB::select('
            SELECT
                B.KODE_TECHNOLOGY,
                T.NAMA_TECHNOLOGY,
                T.KATEGORI
            FROM M_EMPLOYEE_TECHNOLOGY B
            LEFT JOIN M_TECHNOLOGY T ON T.KODE = B.KODE_TECHNOLOGY
            WHERE B.EMPLOYEEID = ?
        ', [$ID]);

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'            => $row->ID,
                'NIK'           => $row->NIK,
                'NAMA_EMPLOYEE' => $row->NAMA_EMPLOYEE,
                'EMAIL'         => $row->EMAIL,
                'PHONE'         => $row->PHONE,
                'JABATAN'       => $row->JABATAN,
                'KODE_COMPANY'  => $row->KODE_COMPANY,
                'KODE_BRANCH'   => $row->KODE_BRANCH,
                'TANGGAL_MASUK' => $row->TANGGAL_MASUK,
                'ISACTIVE'      => $row->ISACTIVE,
                'USERGROUP'     => $row->USERGROUP,
                'USERDEPT'      => $row->USERDEPT,
            ],
            'vskill'      => $vskill,
            'vtechnology' => $vtechnology,
        ]);
    }

    public static function read_department($param)
    {
        $result = DB::select('
            SELECT A.ID, A.KODE, A.NAMA_DEPARTMENT
            FROM M_DEPARTMENT A
            ORDER BY A.KODE
        ');
        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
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

    public static function read_branch($param)
    {
        $KODE_COMPANY = $param['KODE_COMPANY'] ?? '';

        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_BRANCH
            FROM M_BRANCH A
            WHERE A.KODE_COMPANY = ?
            ORDER BY A.KODE
        ', [$KODE_COMPANY]);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_skill($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_SKILL,
                A.KATEGORI
            FROM M_SKILL A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_technology($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_TECHNOLOGY,
                A.KATEGORI
            FROM M_TECHNOLOGY A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata       = $param['vdata'];
        $vskill      = $param['vskill'];
        $vtechnology = $param['vtechnology'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA        NVARCHAR(MAX) = :vdata;
        DECLARE @VSKILL       NVARCHAR(MAX) = :vskill;
        DECLARE @VTECHNOLOGY  NVARCHAR(MAX) = :vtechnology;
        DECLARE @VUSERLOGIN   VARCHAR(50)   = :userlogin;

        DECLARE
            @NIK           VARCHAR(30),
            @NAMA_EMPLOYEE VARCHAR(200),
            @EMAIL         VARCHAR(150),
            @PHONE         VARCHAR(50),
            @JABATAN       VARCHAR(100),
            @KODE_COMPANY  VARCHAR(20),
            @KODE_BRANCH   VARCHAR(20),
            @TANGGAL_MASUK DATE,
            @ISACTIVE      VARCHAR(10),
            @USERGROUP     VARCHAR(50),
            @USERPASSWORD  VARCHAR(100),
            @USERDEPT      VARCHAR(20),
            @NEW_ID        INT;

        SELECT
            @NIK           = NIK,
            @NAMA_EMPLOYEE = NAMA_EMPLOYEE,
            @EMAIL         = EMAIL,
            @PHONE         = PHONE,
            @JABATAN       = JABATAN,
            @KODE_COMPANY  = KODE_COMPANY,
            @KODE_BRANCH   = KODE_BRANCH,
            @TANGGAL_MASUK = TANGGAL_MASUK,
            @ISACTIVE      = ISACTIVE,
            @USERGROUP     = USERGROUP,
            @USERPASSWORD  = USERPASSWORD,
            @USERDEPT      = USERDEPT
        FROM OPENJSON(@VDATA)
        WITH
        (
            NIK           VARCHAR(30),
            NAMA_EMPLOYEE VARCHAR(200),
            EMAIL         VARCHAR(150),
            PHONE         VARCHAR(50),
            JABATAN       VARCHAR(100),
            KODE_COMPANY  VARCHAR(20),
            KODE_BRANCH   VARCHAR(20),
            TANGGAL_MASUK DATE,
            ISACTIVE      VARCHAR(10),
            USERGROUP     VARCHAR(50),
            USERPASSWORD  VARCHAR(100),
            USERDEPT      VARCHAR(20)
        );

        IF ISNULL(@PHONE, '') <> '' AND PATINDEX('%[^0-9]%', @PHONE) > 0
        BEGIN
            SELECT
                'false' AS success,
                'Phone hanya boleh angka.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_EMPLOYEE
            (
                NIK,
                NAMA_EMPLOYEE,
                EMAIL,
                PHONE,
                JABATAN,
                KODE_COMPANY,
                KODE_BRANCH,
                TANGGAL_MASUK,
                ISACTIVE,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @NIK,
                @NAMA_EMPLOYEE,
                @EMAIL,
                @PHONE,
                @JABATAN,
                @KODE_COMPANY,
                @KODE_BRANCH,
                @TANGGAL_MASUK,
                @ISACTIVE,
                @VUSERLOGIN,
                GETDATE()
            );

            SET @NEW_ID = SCOPE_IDENTITY();

            -- Buat CPUSER otomatis jika belum ada
            IF NOT EXISTS (SELECT 1 FROM CPUSER WHERE USERLOGIN = @NIK)
            BEGIN
                INSERT INTO CPUSER
                (
                    USERLOGIN, USERNAME, USERPASSWORD, USERGROUP,
                    USERACTIVE, USEREMAIL, USERDEPT,
                    SYSCREATEUSER, SYSCREATEDATE, BTAPPROVE
                )
                VALUES
                (
                    @NIK, @NAMA_EMPLOYEE,
                    dbo.tdk_encrypt(ISNULL(NULLIF(@USERPASSWORD,''), @NIK)),
                    @USERGROUP, @ISACTIVE, @EMAIL, @USERDEPT,
                    @VUSERLOGIN, GETDATE(), 'NO'
                );
            END

            INSERT INTO M_EMPLOYEE_SKILL (EMPLOYEEID, KODE_SKILL, SYSCREATEUSER, SYSCREATEDATE)
            SELECT
                @NEW_ID,
                J.KODE_SKILL,
                @VUSERLOGIN,
                GETDATE()
            FROM OPENJSON(@VSKILL)
            WITH (KODE_SKILL VARCHAR(30)) J;

            INSERT INTO M_EMPLOYEE_TECHNOLOGY (EMPLOYEEID, KODE_TECHNOLOGY, SYSCREATEUSER, SYSCREATEDATE)
            SELECT
                @NEW_ID,
                J.KODE_TECHNOLOGY,
                @VUSERLOGIN,
                GETDATE()
            FROM OPENJSON(@VTECHNOLOGY)
            WITH (KODE_TECHNOLOGY VARCHAR(30)) J;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Employee berhasil disimpan.' AS message;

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
            'vdata'       => $vdata,
            'vskill'      => $vskill,
            'vtechnology' => $vtechnology,
            'userlogin'   => $param['VUSERLOGIN'],
        ]);

        return json_encode([$result[0]]);
    }

    public static function proses_edit($param)
    {
        $vdata       = $param['vdata'];
        $vskill      = $param['vskill'];
        $vtechnology = $param['vtechnology'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA        NVARCHAR(MAX) = :vdata;
        DECLARE @VSKILL       NVARCHAR(MAX) = :vskill;
        DECLARE @VTECHNOLOGY  NVARCHAR(MAX) = :vtechnology;
        DECLARE @VUSERLOGIN   VARCHAR(50)   = :userlogin;

        DECLARE
            @ID            INT,
            @NIK           VARCHAR(30),
            @NAMA_EMPLOYEE VARCHAR(200),
            @EMAIL         VARCHAR(150),
            @PHONE         VARCHAR(50),
            @JABATAN       VARCHAR(100),
            @KODE_COMPANY  VARCHAR(20),
            @KODE_BRANCH   VARCHAR(20),
            @TANGGAL_MASUK DATE,
            @ISACTIVE      VARCHAR(10),
            @USERGROUP     VARCHAR(50),
            @USERPASSWORD  VARCHAR(100),
            @USERDEPT      VARCHAR(20),
            @OLD_NIK       VARCHAR(30);

        SELECT
            @ID            = ID,
            @NIK           = NIK,
            @NAMA_EMPLOYEE = NAMA_EMPLOYEE,
            @EMAIL         = EMAIL,
            @PHONE         = PHONE,
            @JABATAN       = JABATAN,
            @KODE_COMPANY  = KODE_COMPANY,
            @KODE_BRANCH   = KODE_BRANCH,
            @TANGGAL_MASUK = TANGGAL_MASUK,
            @ISACTIVE      = ISACTIVE,
            @USERGROUP     = USERGROUP,
            @USERPASSWORD  = USERPASSWORD,
            @USERDEPT      = USERDEPT
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID            INT,
            NIK           VARCHAR(30),
            NAMA_EMPLOYEE VARCHAR(200),
            EMAIL         VARCHAR(150),
            PHONE         VARCHAR(50),
            JABATAN       VARCHAR(100),
            KODE_COMPANY  VARCHAR(20),
            KODE_BRANCH   VARCHAR(20),
            TANGGAL_MASUK DATE,
            ISACTIVE      VARCHAR(10),
            USERGROUP     VARCHAR(50),
            USERPASSWORD  VARCHAR(100),
            USERDEPT      VARCHAR(20)
        );

        SELECT @OLD_NIK = NIK FROM M_EMPLOYEE WHERE ID = @ID;

        IF EXISTS
        (
            SELECT 1 FROM M_EMPLOYEE
            WHERE NIK = @NIK AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'NIK sudah digunakan.' AS message;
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

            UPDATE M_EMPLOYEE SET
                NIK           = @NIK,
                NAMA_EMPLOYEE = @NAMA_EMPLOYEE,
                EMAIL         = @EMAIL,
                PHONE         = @PHONE,
                JABATAN       = @JABATAN,
                KODE_COMPANY  = @KODE_COMPANY,
                KODE_BRANCH   = @KODE_BRANCH,
                TANGGAL_MASUK = @TANGGAL_MASUK,
                ISACTIVE      = @ISACTIVE,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data Employee tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            -- Sync CPUSER: jika NIK berubah, update USERLOGIN lama
            IF EXISTS (SELECT 1 FROM CPUSER WHERE USERLOGIN = @OLD_NIK)
            BEGIN
                UPDATE CPUSER SET
                    USERLOGIN     = @NIK,
                    USERNAME      = @NAMA_EMPLOYEE,
                    USERGROUP     = @USERGROUP,
                    USERACTIVE    = @ISACTIVE,
                    USEREMAIL     = @EMAIL,
                    USERDEPT      = @USERDEPT,
                    SYSUPDATEUSER = @VUSERLOGIN,
                    SYSUPDATEDATE = GETDATE()
                WHERE USERLOGIN = @OLD_NIK;

                IF(ISNULL(@USERPASSWORD,'') <> '')
                BEGIN
                    UPDATE CPUSER SET USERPASSWORD = dbo.tdk_encrypt(@USERPASSWORD)
                    WHERE USERLOGIN = @NIK;
                END
            END
            ELSE
            BEGIN
                INSERT INTO CPUSER
                (
                    USERLOGIN, USERNAME, USERPASSWORD, USERGROUP,
                    USERACTIVE, USEREMAIL, USERDEPT,
                    SYSCREATEUSER, SYSCREATEDATE, BTAPPROVE
                )
                VALUES
                (
                    @NIK, @NAMA_EMPLOYEE,
                    dbo.tdk_encrypt(ISNULL(NULLIF(@USERPASSWORD,''), @NIK)),
                    @USERGROUP, @ISACTIVE, @EMAIL, @USERDEPT,
                    @VUSERLOGIN, GETDATE(), 'NO'
                );
            END

            -- replace children
            DELETE FROM M_EMPLOYEE_SKILL      WHERE EMPLOYEEID = @ID;
            DELETE FROM M_EMPLOYEE_TECHNOLOGY WHERE EMPLOYEEID = @ID;

            INSERT INTO M_EMPLOYEE_SKILL (EMPLOYEEID, KODE_SKILL, SYSCREATEUSER, SYSCREATEDATE)
            SELECT
                @ID,
                J.KODE_SKILL,
                @VUSERLOGIN,
                GETDATE()
            FROM OPENJSON(@VSKILL)
            WITH (KODE_SKILL VARCHAR(30)) J;

            INSERT INTO M_EMPLOYEE_TECHNOLOGY (EMPLOYEEID, KODE_TECHNOLOGY, SYSCREATEUSER, SYSCREATEDATE)
            SELECT
                @ID,
                J.KODE_TECHNOLOGY,
                @VUSERLOGIN,
                GETDATE()
            FROM OPENJSON(@VTECHNOLOGY)
            WITH (KODE_TECHNOLOGY VARCHAR(30)) J;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Employee berhasil diupdate.' AS message;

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
            'vdata'       => $vdata,
            'vskill'      => $vskill,
            'vtechnology' => $vtechnology,
            'userlogin'   => $param['VUSERLOGIN'],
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
                SELECT 1 FROM M_EMPLOYEE WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Employee tidak ditemukan.' AS message;
                RETURN;
            END

            DECLARE @DEL_NIK VARCHAR(30);
            SELECT @DEL_NIK = NIK FROM M_EMPLOYEE WHERE ID = @ID;

            DELETE FROM M_EMPLOYEE_SKILL       WHERE EMPLOYEEID = @ID;
            DELETE FROM M_EMPLOYEE_TECHNOLOGY  WHERE EMPLOYEEID = @ID;
            DELETE FROM M_PROJECT_ASSIGNMENT   WHERE EMPLOYEEID = @ID;
            DELETE FROM T_TASK_ASSIGNMENT      WHERE EMPLOYEEID = @ID;
            DELETE FROM T_BUG_REPORT           WHERE REPORTERID = @ID;
            DELETE FROM T_BUG_VERIFICATION     WHERE VERIFIERID = @ID;
            DELETE FROM T_TESTING_RESULT       WHERE TESTERID   = @ID;
            DELETE FROM M_EMPLOYEE             WHERE ID = @ID;
            DELETE FROM CPUSER                WHERE USERLOGIN  = @DEL_NIK;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Employee berhasil dihapus.' AS message;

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
