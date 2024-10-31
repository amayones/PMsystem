<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Status Approval/Revise</title>
    <style>
        .container {
            text-align: center;
            margin-top: 50px;
        }

        .box {
            width: 300px;
            padding: 20px;
            border: 1px solid #ccc;
            box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1); /* Menambahkan shadow */
            border-radius: 8px;
            display: inline-block;
            text-align: left; /* Agar teks dalam kotak berada di kiri */
            margin-bottom: 20px;
        }

        .status {
            font-size: 20px;
            margin-bottom: 10px; /* Membuat jarak antara status dan keterangan */
        }

        .keterangan {
            font-size: 16px;
        }

        .countdown {
            font-size: 16px;
            color: #666;
            margin-bottom: 10px;
        }

    </style>
</head>
<body>
    <div class="container">
        <div class="box">
            <div class="status"><?php echo 'Status: ' . $success; ?></div>
            <div class="keterangan"><?php echo 'Message: '. $message; ?></div> <br />
            <div id="countdown" class="countdown"></div> <!-- Tambahkan label hitung mundur -->
        </div>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var countdown = 5; // Nilai awal hitung mundur

            // Fungsi untuk menampilkan hitung mundur dan menutup tab browser setelah 5 detik
            function countdownAndClose() {
                var countdownElement = document.getElementById('countdown');

                // Update label hitung mundur
                countdownElement.textContent = 'Close Browser: ' + countdown;

                // Kurangi nilai hitung mundur
                countdown--;

                // Jika nilai hitung mundur mencapai 0, tutup tab
                if (countdown <= 0) {
                    // window.open('', '_self', '').close();
                    window.close('','_parent','');
                    window.close();
                    top.window.close();
                } else {
                    // Jika belum mencapai 0, lanjutkan hitung mundur setiap detik
                    setTimeout(countdownAndClose, 1000); // 1000 milidetik = 1 detik
                }
            }

            // Panggil fungsi countdownAndClose untuk memulai hitung mundur
            countdownAndClose();
        });
    </script>
</body>
</html>
