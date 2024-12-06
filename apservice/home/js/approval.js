document.addEventListener("DOMContentLoaded", function () {
    var countdown = 5; // Nilai awal hitung mundur

    // Fungsi untuk menampilkan hitung mundur dan menutup tab browser setelah 5 detik
    function countdownAndClose() {
        var countdownElement = document.getElementById("countdown");

        // Update label hitung mundur
        countdownElement.textContent = "Close Browser: " + countdown;

        // Kurangi nilai hitung mundur
        countdown--;

        // Jika nilai hitung mundur mencapai 0, tutup tab
        if (countdown <= 0) {
            // window.open('', '_self', '').close();
            window.close("", "_parent", "");
            window.close();
            top.window.close();
            countdownElement.textContent =
                "Failed to automatically close tab. But you can close this tab";
        } else {
            // Jika belum mencapai 0, lanjutkan hitung mundur setiap detik
            setTimeout(countdownAndClose, 1000); // 1000 milidetik = 1 detik
        }
    }

    // Panggil fungsi countdownAndClose untuk memulai hitung mundur
    countdownAndClose();
});
