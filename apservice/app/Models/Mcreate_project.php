<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mcreate_project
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
                A.KODE,
                A.NAMA_PROJECT,
                A.KODE_CLIENT,
                C.NAMA_CLIENT,
                A.KODE_COMPANY,
                CO.NAMA_COMPANY,
                A.KODE_PROJECTTYPE,
                PT.NAMA_PROJECT_TYPE AS NAMA_PROJECTTYPE,
                A.KODE_PRIORITY,
                PR.NAMA_PRIORITY,
                A.KODE_STATUS,
                ST.NAMA_STATUS,
                A.PROJECT_MANAGER,
                E.NAMA_EMPLOYEE AS NAMA_PM,
                A.START_DATE,
                A.END_DATE,
                A.DESCRIPTION,
                A.ISACTIVE,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_PROJECT A
            LEFT JOIN M_CLIENT       C  ON C.KODE  = A.KODE_CLIENT
            LEFT JOIN M_COMPANY      CO ON CO.KODE = A.KODE_COMPANY
            LEFT JOIN M_PROJECT_TYPE PT ON PT.KODE = A.KODE_PROJECTTYPE
            LEFT JOIN M_PRIORITY     PR ON PR.KODE = A.KODE_PRIORITY
            LEFT JOIN M_STATUS       ST ON ST.KODE = A.KODE_STATUS
            LEFT JOIN M_EMPLOYEE     E  ON E.NIK   = A.PROJECT_MANAGER
            WHERE 1=1
        ";

        $bindings = [];
        $columnMap = [
            'KODE'              => 'A.KODE',
            'NAMA_PROJECT'      => 'A.NAMA_PROJECT',
            'NAMA_CLIENT'       => 'C.NAMA_CLIENT',
            'NAMA_COMPANY'      => 'CO.NAMA_COMPANY',
            'NAMA_PROJECT_TYPE' => 'PT.NAMA_PROJECT_TYPE',
            'NAMA_PROJECTTYPE'  => 'PT.NAMA_PROJECT_TYPE',
            'NAMA_PRIORITY'     => 'PR.NAMA_PRIORITY',
            'NAMA_STATUS'       => 'ST.NAMA_STATUS',
            'NAMA_PM'           => 'E.NAMA_EMPLOYEE',
            'DESCRIPTION'       => 'A.DESCRIPTION',
        ];

        $sql = self::applyFilter($sql, $bindings, $param, $columnMap);
        $sql .= " ORDER BY A.KODE";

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
                A.KODE,
                A.NAMA_PROJECT,
                A.KODE_CLIENT,
                A.KODE_COMPANY,
                A.KODE_PROJECTTYPE,
                A.KODE_PRIORITY,
                A.KODE_STATUS,
                A.PROJECT_MANAGER,
                A.START_DATE,
                A.END_DATE,
                A.DESCRIPTION,
                A.ISACTIVE
            FROM M_PROJECT A
            WHERE A.ID = ?
        ', [$ID]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data Project tidak ditemukan.',
            ]);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'               => $row->ID,
                'KODE'             => $row->KODE,
                'NAMA_PROJECT'     => $row->NAMA_PROJECT,
                'KODE_CLIENT'      => $row->KODE_CLIENT,
                'KODE_COMPANY'     => $row->KODE_COMPANY,
                'KODE_PROJECTTYPE' => $row->KODE_PROJECTTYPE,
                'KODE_PRIORITY'    => $row->KODE_PRIORITY,
                'KODE_STATUS'      => $row->KODE_STATUS,
                'PROJECT_MANAGER'  => $row->PROJECT_MANAGER,
                'START_DATE'       => $row->START_DATE,
                'END_DATE'         => $row->END_DATE,
                'DESCRIPTION'      => $row->DESCRIPTION,
                'ISACTIVE'         => $row->ISACTIVE,
            ],
        ]);
    }

    public static function read_client($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_CLIENT
            FROM M_CLIENT A
            ORDER BY A.KODE
        ');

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
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_project_type($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_PROJECT_TYPE AS NAMA_PROJECTTYPE
            FROM M_PROJECT_TYPE A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_priority($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_PRIORITY
            FROM M_PRIORITY A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.LEVEL
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_status($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_STATUS
            FROM M_STATUS A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.KODE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function read_employee($param)
    {
        $result = DB::select('
            SELECT
                A.ID,
                A.NIK,
                A.NAMA_EMPLOYEE
            FROM M_EMPLOYEE A
            WHERE A.ISACTIVE = \'YES\'
            ORDER BY A.NAMA_EMPLOYEE
        ');

        return json_encode([
            'success'   => 'true',
            'Rows'      => $result,
            'TotalRows' => count($result),
        ]);
    }

    public static function proses_insert($param)
    {
        $vdata = $param['vdata'];

        $NSQL = <<<SQL
        SET NOCOUNT ON;

        DECLARE @VDATA      NVARCHAR(MAX) = :vdata;
        DECLARE @VUSERLOGIN VARCHAR(50)   = :userlogin;

        DECLARE
            @KODE             VARCHAR(50),
            @NAMA_PROJECT     VARCHAR(200),
            @KODE_CLIENT      VARCHAR(50),
            @KODE_COMPANY     VARCHAR(50),
            @KODE_PROJECTTYPE VARCHAR(50),
            @KODE_PRIORITY    VARCHAR(50),
            @KODE_STATUS      VARCHAR(50),
            @PROJECT_MANAGER  VARCHAR(50),
            @START_DATE       DATE,
            @END_DATE         DATE,
            @DESCRIPTION      VARCHAR(MAX),
            @ISACTIVE         VARCHAR(10),
            @SEQ              INT;

        SELECT
            @NAMA_PROJECT     = NAMA_PROJECT,
            @KODE_CLIENT      = KODE_CLIENT,
            @KODE_COMPANY     = KODE_COMPANY,
            @KODE_PROJECTTYPE = KODE_PROJECTTYPE,
            @KODE_PRIORITY    = KODE_PRIORITY,
            @KODE_STATUS      = KODE_STATUS,
            @PROJECT_MANAGER  = PROJECT_MANAGER,
            @START_DATE       = START_DATE,
            @END_DATE         = END_DATE,
            @DESCRIPTION      = DESCRIPTION,
            @ISACTIVE         = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_PROJECT     VARCHAR(200),
            KODE_CLIENT      VARCHAR(50),
            KODE_COMPANY     VARCHAR(50),
            KODE_PROJECTTYPE VARCHAR(50),
            KODE_PRIORITY    VARCHAR(50),
            KODE_STATUS      VARCHAR(50),
            PROJECT_MANAGER  VARCHAR(50),
            START_DATE       DATE,
            END_DATE         DATE,
            DESCRIPTION      VARCHAR(MAX),
            ISACTIVE         VARCHAR(10)
        );

        SELECT @SEQ = ISNULL(MAX(CAST(SUBSTRING(KODE, 4, LEN(KODE)) AS INT)), 0) + 1 FROM M_PROJECT WHERE KODE LIKE 'PRJ%' AND ISNUMERIC(SUBSTRING(KODE, 4, LEN(KODE))) = 1;
        SET @KODE = 'PRJ' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_PROJECT
            (
                KODE,
                NAMA_PROJECT,
                KODE_CLIENT,
                KODE_COMPANY,
                KODE_PROJECTTYPE,
                KODE_PRIORITY,
                KODE_STATUS,
                PROJECT_MANAGER,
                START_DATE,
                END_DATE,
                DESCRIPTION,
                ISACTIVE,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_PROJECT,
                @KODE_CLIENT,
                @KODE_COMPANY,
                @KODE_PROJECTTYPE,
                @KODE_PRIORITY,
                @KODE_STATUS,
                @PROJECT_MANAGER,
                @START_DATE,
                @END_DATE,
                @DESCRIPTION,
                ISNULL(@ISACTIVE, 'YES'),
                @VUSERLOGIN,
                GETDATE()
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data Project berhasil disimpan.' AS message;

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
            @ID               INT,
            @KODE             VARCHAR(50),
            @NAMA_PROJECT     VARCHAR(200),
            @KODE_CLIENT      VARCHAR(50),
            @KODE_COMPANY     VARCHAR(50),
            @KODE_PROJECTTYPE VARCHAR(50),
            @KODE_PRIORITY    VARCHAR(50),
            @KODE_STATUS      VARCHAR(50),
            @PROJECT_MANAGER  VARCHAR(50),
            @START_DATE       DATE,
            @END_DATE         DATE,
            @DESCRIPTION      VARCHAR(MAX),
            @ISACTIVE         VARCHAR(10);

        SELECT
            @ID               = ID,
            @KODE             = KODE,
            @NAMA_PROJECT     = NAMA_PROJECT,
            @KODE_CLIENT      = KODE_CLIENT,
            @KODE_COMPANY     = KODE_COMPANY,
            @KODE_PROJECTTYPE = KODE_PROJECTTYPE,
            @KODE_PRIORITY    = KODE_PRIORITY,
            @KODE_STATUS      = KODE_STATUS,
            @PROJECT_MANAGER  = PROJECT_MANAGER,
            @START_DATE       = START_DATE,
            @END_DATE         = END_DATE,
            @DESCRIPTION      = DESCRIPTION,
            @ISACTIVE         = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID               INT,
            KODE             VARCHAR(50),
            NAMA_PROJECT     VARCHAR(200),
            KODE_CLIENT      VARCHAR(50),
            KODE_COMPANY     VARCHAR(50),
            KODE_PROJECTTYPE VARCHAR(50),
            KODE_PRIORITY    VARCHAR(50),
            KODE_STATUS      VARCHAR(50),
            PROJECT_MANAGER  VARCHAR(50),
            START_DATE       DATE,
            END_DATE         DATE,
            DESCRIPTION      VARCHAR(MAX),
            ISACTIVE         VARCHAR(10)
        );

        IF EXISTS
        (
            SELECT 1 FROM M_PROJECT
            WHERE KODE = @KODE AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Project sudah digunakan.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE M_PROJECT SET
                KODE             = @KODE,
                NAMA_PROJECT     = @NAMA_PROJECT,
                KODE_CLIENT      = @KODE_CLIENT,
                KODE_COMPANY     = @KODE_COMPANY,
                KODE_PROJECTTYPE = @KODE_PROJECTTYPE,
                KODE_PRIORITY    = @KODE_PRIORITY,
                KODE_STATUS      = @KODE_STATUS,
                PROJECT_MANAGER  = @PROJECT_MANAGER,
                START_DATE       = @START_DATE,
                END_DATE         = @END_DATE,
                DESCRIPTION      = @DESCRIPTION,
                ISACTIVE         = @ISACTIVE,
                SYSUPDATEUSER    = @VUSERLOGIN,
                SYSUPDATEDATE    = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data Project tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data Project berhasil diupdate.' AS message;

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
                SELECT 1 FROM M_PROJECT WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Project tidak ditemukan.' AS message;
                RETURN;
            END

            -- Delete financial child records
            DELETE FROM T_PAYMENT WHERE INVOICEID IN (SELECT ID FROM T_INVOICE WHERE BUDGETID IN (SELECT ID FROM M_PROJECT_BUDGET WHERE PROJECTID = @ID));
            DELETE FROM T_INVOICE WHERE BUDGETID IN (SELECT ID FROM M_PROJECT_BUDGET WHERE PROJECTID = @ID);
            DELETE FROM M_PROJECT_BUDGET WHERE PROJECTID = @ID;

            -- Delete project assignments
            DELETE FROM M_PROJECT_ASSIGNMENT WHERE PROJECTID = @ID;

            -- Delete tasks and all task-related child records
            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID IN (SELECT ID FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID)));
            DELETE FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID)));
            DELETE FROM T_TESTING_RESULT WHERE TESTCASEID IN (SELECT ID FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID)));
            DELETE FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID));
            DELETE FROM T_WORK_LOG WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID));
            DELETE FROM T_UPDATE_PROGRESS WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID));
            DELETE FROM T_ATTACHMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID));
            DELETE FROM T_TASK_ASSIGNMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID));
            DELETE FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID);
            DELETE FROM T_PROJECT_SCHEDULE WHERE PROJECTID = @ID;

            -- Delete issues, closing, progress
            DELETE FROM T_ISSUE_TRACKING WHERE PROJECTID = @ID;
            DELETE FROM T_PROJECT_CLOSING WHERE PROJECTID = @ID;
            DELETE FROM T_PROJECT_PROGRESS WHERE PROJECTID = @ID;

            DELETE FROM M_PROJECT WHERE ID = @ID;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Project berhasil dihapus.' AS message;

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
