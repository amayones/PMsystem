<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Mmilestone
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
        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_MILESTONE,
                A.URUTAN,
                A.KETERANGAN,
                A.ISACTIVE,
                A.SYSCREATEUSER AS CREATEUSER,
                A.SYSCREATEDATE AS CREATEDATE,
                A.SYSUPDATEUSER AS UPDATEUSER,
                A.SYSUPDATEDATE AS UPDATEDATE
            FROM M_MILESTONE A
            ORDER BY A.URUTAN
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

        $result = DB::select('
            SELECT
                A.ID,
                A.KODE,
                A.NAMA_MILESTONE,
                A.URUTAN,
                A.KETERANGAN,
                A.ISACTIVE
            FROM M_MILESTONE A
            WHERE A.ID = ?
        ', [$ID]);

        if (count($result) === 0) {
            return json_encode([
                'success' => 'false',
                'message' => 'Data Milestone tidak ditemukan.',
            ]);
        }

        $row = $result[0];

        return json_encode([
            'success' => 'true',
            'vheader' => [
                'ID'             => $row->ID,
                'KODE'           => $row->KODE,
                'NAMA_MILESTONE' => $row->NAMA_MILESTONE,
                'URUTAN'         => $row->URUTAN,
                'KETERANGAN'     => $row->KETERANGAN,
                'ISACTIVE'       => $row->ISACTIVE,
            ],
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
            @KODE           VARCHAR(20),
            @NAMA_MILESTONE VARCHAR(100),
            @URUTAN         INT,
            @KETERANGAN     VARCHAR(500),
            @ISACTIVE       VARCHAR(5),
            @SEQ            INT;

        SELECT
            @NAMA_MILESTONE = NAMA_MILESTONE,
            @URUTAN         = URUTAN,
            @KETERANGAN     = KETERANGAN,
            @ISACTIVE       = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            NAMA_MILESTONE VARCHAR(100),
            URUTAN         INT,
            KETERANGAN     VARCHAR(500),
            ISACTIVE       VARCHAR(5)
        );

        SELECT @SEQ = ISNULL(MAX(CAST(SUBSTRING(KODE, 3, LEN(KODE)) AS INT)), 0) + 1 FROM M_MILESTONE WHERE KODE LIKE 'MS%' AND ISNUMERIC(SUBSTRING(KODE, 3, LEN(KODE))) = 1;
        SET @KODE = 'MS' + RIGHT('000' + CAST(@SEQ AS VARCHAR), 3);

        IF @URUTAN IS NULL OR @URUTAN < 1
        BEGIN
            SELECT
                'false' AS success,
                'Urutan harus berupa angka bulat minimal 1.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            INSERT INTO M_MILESTONE
            (
                KODE,
                NAMA_MILESTONE,
                URUTAN,
                KETERANGAN,
                ISACTIVE,
                SYSCREATEUSER,
                SYSCREATEDATE
            )
            VALUES
            (
                @KODE,
                @NAMA_MILESTONE,
                @URUTAN,
                @KETERANGAN,
                ISNULL(@ISACTIVE, 'YES'),
                @VUSERLOGIN,
                GETDATE()
            );

            COMMIT;

            SELECT
                'true' AS success,
                'Data Milestone berhasil disimpan.' AS message;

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
            @ID             INT,
            @KODE           VARCHAR(20),
            @NAMA_MILESTONE VARCHAR(100),
            @URUTAN         INT,
            @KETERANGAN     VARCHAR(500),
            @ISACTIVE       VARCHAR(5);

        SELECT
            @ID             = ID,
            @KODE           = KODE,
            @NAMA_MILESTONE = NAMA_MILESTONE,
            @URUTAN         = URUTAN,
            @KETERANGAN     = KETERANGAN,
            @ISACTIVE       = ISACTIVE
        FROM OPENJSON(@VDATA)
        WITH
        (
            ID             INT,
            KODE           VARCHAR(20),
            NAMA_MILESTONE VARCHAR(100),
            URUTAN         INT,
            KETERANGAN     VARCHAR(500),
            ISACTIVE       VARCHAR(5)
        );

        IF EXISTS
        (
            SELECT 1 FROM M_MILESTONE
            WHERE KODE = @KODE AND ID <> @ID
        )
        BEGIN
            SELECT
                'false' AS success,
                'Kode Milestone sudah digunakan.' AS message;
            RETURN;
        END

        IF @URUTAN IS NULL OR @URUTAN < 1
        BEGIN
            SELECT
                'false' AS success,
                'Urutan harus berupa angka bulat minimal 1.' AS message;
            RETURN;
        END

        BEGIN TRY

            BEGIN TRAN;

            UPDATE M_MILESTONE SET
                KODE           = @KODE,
                NAMA_MILESTONE = @NAMA_MILESTONE,
                URUTAN         = @URUTAN,
                KETERANGAN     = @KETERANGAN,
                ISACTIVE       = @ISACTIVE,
                SYSUPDATEUSER  = @VUSERLOGIN,
                SYSUPDATEDATE  = GETDATE()
            WHERE ID = @ID;

            IF @@ROWCOUNT = 0
            BEGIN
                ROLLBACK;

                SELECT
                    'false' AS success,
                    'Data Milestone tidak ditemukan untuk diupdate.' AS message;
                RETURN;
            END

            COMMIT;

            SELECT
                'true' AS success,
                'Data Milestone berhasil diupdate.' AS message;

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
                SELECT 1 FROM M_MILESTONE WHERE ID = @ID
            )
            BEGIN
                SELECT
                    'false' AS success,
                    'Data Milestone tidak ditemukan.' AS message;
                RETURN;
            END

            DELETE FROM T_BUG_VERIFICATION WHERE BUGREPORTID IN (SELECT ID FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID)));
            DELETE FROM T_BUG_REPORT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_TESTING_RESULT WHERE TESTCASEID IN (SELECT ID FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID)));
            DELETE FROM T_TEST_CASE WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_WORK_LOG WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_UPDATE_PROGRESS WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_ATTACHMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_TASK_ASSIGNMENT WHERE TASKID IN (SELECT ID FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID));
            DELETE FROM T_TASK WHERE PROJECTSCHEDULEID IN (SELECT ID FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID);
            DELETE FROM T_PROJECT_SCHEDULE WHERE MILESTONEID = @ID;

            DELETE FROM M_MILESTONE WHERE ID = @ID;

            COMMIT;

            SELECT
                'true' AS success,
                'Data Milestone berhasil dihapus.' AS message;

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
