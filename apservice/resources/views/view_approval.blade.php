<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Status Approval/Revise</title>
    <link rel="stylesheet" href="css/approval.css" />
</head>
<body>
    <div class="container">
        <div class="box">
            <div class="status"><?php echo 'Status: ' . $success; ?></div>
            <div class="keterangan"><?php echo 'Message: '. $message; ?></div> <br />
            <div id="countdown" class="countdown"></div> <!-- Tambahkan label hitung mundur -->
        </div>
    </div>

    <script src="js/approval.js">
    </script>
</body>
</html>
