<?php
defined('BASEPATH') or exit('No direct script access allowed');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

class Tdkmail
{

    public static function TdksendEmail($to, $subject, $message)
    {

        $mail = new PHPMailer(true);

        $mail->SMTPDebug = SMTP::DEBUG_SERVER;
        $mail->isSMTP();
        $mail->Host       = 'smtp.googlemail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = 'hoirul.ahmad@tdkreasi.com'; // ubah dengan alamat email Anda
        $mail->Password   = '(Albaqarah)123'; // ubah dengan password email Anda
        $mail->SMTPSecure = 'ssl';
        $mail->Port       = 465;

        $mail->setFrom('hoirul.ahmad@tdkreasi.com', 'Hoirul - System'); // ubah dengan alamat email Anda
        $mail->addAddress($to);
        $mail->addReplyTo('hoirul.ahmad@tdkreasi.com', 'Hoirul - System'); // ubah dengan alamat email Anda

        // Isi Email
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $message;

        // Hanya panggil send() satu kali
        if ($mail->send()) {
            return true; // Email berhasil terkirim
        } else {
            return false; // Gagal mengirim email
        }
    }
}
