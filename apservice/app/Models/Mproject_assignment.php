<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mproject_assignment
{
    public static function handleAction($method, $params)
    {
        switch ($method) {
            case 'read_data':
                return self::read_data($params);
            case 'read_detail':
                return self::read_detail($params);
            case 'read_project':
                return self::read_project($params);
            case 'read_employee':
                return self::read_employee($params);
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
                A.PROJECTID,
                P.KODE AS KODE_PROJECT,
                P.NAMA_PROJECT,
                A.EMPLOYEEID,
                E.NIK,
                E.NAMA_EMPLOYEE,
                A.ROLE,
                A.ALLOCATION,
                A.STARTDATE,
                A.ENDDATE,
                A.STATUS,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_PROJECT_ASSIGNMENT A
            LEFT JOIN M_PROJECT  P ON P.ID = A.PROJECTID
            LEFT JOIN M_EMPLOYEE E ON E.ID = A.EMPLOYEEID
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = array(
            'NAMA_PROJECT' => 'P.NAMA_PROJECT',
            'NAMA_EMPLOYEE' => 'E.NAMA_EMPLOYEE',
            'ROLE' => 'A.ROLE',
            'STATUS' => 'A.STATUS',
        );

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY A.ID DESC";

        $result = DB::select($sql, $bindings);

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    protected static function applyFilter($sql, array &$bindings, $param, array $columnMap)
    {
        foreach ($columnMap as $key => $column) {
            if (!empty($param[$key])) {
                $bindKey = 'f_' . strtolower($key);
                $sql .= " AND {$column} LIKE :{$bindKey}";
                $bindings[$bindKey] = '%' . $param[$key] . '%';
            }
        }

        if (!empty($param['search'])) {
            $searchConditions = [];
            foreach ($columnMap as $column) {
                $searchConditions[] = "{$column} LIKE :global_search";
            }
            if ($searchConditions) {
                $sql .= " AND (" . implode(' OR ', $searchConditions) . ")";
                $bindings['global_search'] = '%' . $param['search'] . '%';
            }
        }

        return $sql;
    }

    public static function read_detail($param)
    {
        $result = DB::select("
            SELECT
                A.ID,
                A.PROJECTID,
                P.KODE AS KODE_PROJECT,
                P.NAMA_PROJECT,
                A.EMPLOYEEID,
                E.NIK,
                E.NAMA_EMPLOYEE,
                A.ROLE,
                A.ALLOCATION,
                A.STARTDATE,
                A.ENDDATE,
                A.STATUS
            FROM M_PROJECT_ASSIGNMENT A
            LEFT JOIN M_PROJECT  P ON P.ID = A.PROJECTID
            LEFT JOIN M_EMPLOYEE E ON E.ID = A.EMPLOYEEID
            WHERE A.ID = :id
        ", ['id' => $param['ID']]);

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'           => $row->ID,
                'PROJECTID'    => $row->PROJECTID,
                'KODE_PROJECT' => $row->KODE_PROJECT,
                'NAMA_PROJECT' => $row->NAMA_PROJECT,
                'EMPLOYEEID'   => $row->EMPLOYEEID,
                'NIK'          => $row->NIK,
                'NAMA_EMPLOYEE' => $row->NAMA_EMPLOYEE,
                'ROLE'         => $row->ROLE,
                'ALLOCATION'   => $row->ALLOCATION,
                'STARTDATE'    => $row->STARTDATE,
                'ENDDATE'      => $row->ENDDATE,
                'STATUS'       => $row->STATUS,
            ],
        ]);
    }

    public static function read_project($param)
    {
        $result = DB::select("
            SELECT ID, KODE, NAMA_PROJECT
            FROM M_PROJECT
            WHERE ISACTIVE = 'YES'
            ORDER BY KODE
        ");

        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function read_employee($param)
    {
        $result = DB::select("
            SELECT ID, NIK, NAMA_EMPLOYEE, JABATAN
            FROM M_EMPLOYEE
            WHERE ISACTIVE = 'YES'
            ORDER BY NAMA_EMPLOYEE
        ");

        return json_encode(['success' => 'true', 'Rows' => $result, 'TotalRows' => count($result)]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @PROJECTID  INT,
            @EMPLOYEEID INT,
            @ROLE       VARCHAR(100),
            @ALLOCATION INT,
            @STARTDATE  DATE,
            @ENDDATE    DATE,
            @STATUS     VARCHAR(10);

        SELECT
            @PROJECTID  = PROJECTID,
            @EMPLOYEEID = EMPLOYEEID,
            @ROLE       = ROLE,
            @ALLOCATION = ALLOCATION,
            @STARTDATE  = STARTDATE,
            @ENDDATE    = ENDDATE,
            @STATUS     = STATUS
        FROM OPENJSON(@VDATA)
        WITH (
            PROJECTID  INT,
            EMPLOYEEID INT,
            ROLE       VARCHAR(100),
            ALLOCATION INT,
            STARTDATE  DATE,
            ENDDATE    DATE,
            STATUS     VARCHAR(10)
        );

        IF EXISTS (
            SELECT 1 FROM M_PROJECT_ASSIGNMENT
            WHERE PROJECTID = @PROJECTID AND EMPLOYEEID = @EMPLOYEEID
              AND ROLE = @ROLE AND STATUS = 'ACTIVE'
        )
        BEGIN
            SELECT 'false' AS success, 'Employee sudah memiliki assignment aktif dengan role yang sama pada project ini.' AS message;
            RETURN;
        END

        IF @ALLOCATION IS NULL OR @ALLOCATION < 1 OR @ALLOCATION > 100
        BEGIN
            SELECT 'false' AS success, 'Allocation harus di antara 1 - 100.' AS message;
            RETURN;
        END

        IF @ENDDATE < @STARTDATE
        BEGIN
            SELECT 'false' AS success, 'End Date tidak boleh lebih kecil dari Start Date.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            INSERT INTO M_PROJECT_ASSIGNMENT
                (PROJECTID, EMPLOYEEID, ROLE, ALLOCATION, STARTDATE, ENDDATE, STATUS, SYSCREATEUSER, SYSCREATEDATE)
            VALUES
                (@PROJECTID, @EMPLOYEEID, @ROLE, @ALLOCATION, @STARTDATE, @ENDDATE, @STATUS, @VUSERLOGIN, GETDATE());

            COMMIT;
            SELECT 'true' AS success, 'Data Assignment berhasil disimpan.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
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
            @ID         INT,
            @PROJECTID  INT,
            @EMPLOYEEID INT,
            @ROLE       VARCHAR(100),
            @ALLOCATION INT,
            @STARTDATE  DATE,
            @ENDDATE    DATE,
            @STATUS     VARCHAR(10);

        SELECT
            @ID         = ID,
            @PROJECTID  = PROJECTID,
            @EMPLOYEEID = EMPLOYEEID,
            @ROLE       = ROLE,
            @ALLOCATION = ALLOCATION,
            @STARTDATE  = STARTDATE,
            @ENDDATE    = ENDDATE,
            @STATUS     = STATUS
        FROM OPENJSON(@VDATA)
        WITH (
            ID         INT,
            PROJECTID  INT,
            EMPLOYEEID INT,
            ROLE       VARCHAR(100),
            ALLOCATION INT,
            STARTDATE  DATE,
            ENDDATE    DATE,
            STATUS     VARCHAR(10)
        );

        IF EXISTS (
            SELECT 1 FROM M_PROJECT_ASSIGNMENT
            WHERE PROJECTID = @PROJECTID AND EMPLOYEEID = @EMPLOYEEID
              AND ROLE = @ROLE AND STATUS = 'ACTIVE' AND ID <> @ID
        )
        BEGIN
            SELECT 'false' AS success, 'Employee sudah memiliki assignment aktif dengan role yang sama pada project ini.' AS message;
            RETURN;
        END

        IF @ALLOCATION IS NULL OR @ALLOCATION < 1 OR @ALLOCATION > 100
        BEGIN
            SELECT 'false' AS success, 'Allocation harus di antara 1 - 100.' AS message;
            RETURN;
        END

        IF @ENDDATE < @STARTDATE
        BEGIN
            SELECT 'false' AS success, 'End Date tidak boleh lebih kecil dari Start Date.' AS message;
            RETURN;
        END

        BEGIN TRY
            BEGIN TRAN;

            UPDATE M_PROJECT_ASSIGNMENT SET
                PROJECTID     = @PROJECTID,
                EMPLOYEEID    = @EMPLOYEEID,
                ROLE          = @ROLE,
                ALLOCATION    = @ALLOCATION,
                STARTDATE     = @STARTDATE,
                ENDDATE       = @ENDDATE,
                STATUS        = @STATUS,
                SYSUPDATEUSER = @VUSERLOGIN,
                SYSUPDATEDATE = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;
                SELECT 'false' AS success, 'Data tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;
            SELECT 'true' AS success, 'Data Assignment berhasil diupdate.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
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

            IF NOT EXISTS (SELECT 1 FROM M_PROJECT_ASSIGNMENT WHERE ID = @ID)
            BEGIN
                SELECT 'false' AS success, 'Data tidak ditemukan.' AS message;
                RETURN;
            END

            DELETE FROM M_PROJECT_ASSIGNMENT WHERE ID = @ID;

            COMMIT;
            SELECT 'true' AS success, 'Data Assignment berhasil dihapus.' AS message;
        END TRY
        BEGIN CATCH
            IF XACT_STATE() <> 0 ROLLBACK;
            SELECT 'false' AS success, 'Error : ' + ERROR_MESSAGE() AS message;
        END CATCH;
        SQL;

        $result = DB::select($NSQL, ['ID' => $ID]);

        return json_encode([$result[0]]);
    }
}
