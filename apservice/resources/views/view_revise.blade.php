<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Petty Cash Revise</title>
    <style>
        .container {
            text-align: center;
            margin-top: 50px;
        }

        .input-box {
            width: 500px;
            padding: 20px;
            border: 1px solid #ccc;
            box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1); /* Menambahkan shadow */
            border-radius: 8px;
            display: inline-block;
            text-align: left; /* Agar teks dalam kotak berada di kiri */
            margin-bottom: 20px;
        }

        .input-box input[type="text"],
        .input-box textarea {
            width: calc(100% - 40px); /* Lebar input = 100% - padding kiri dan kanan */
            margin-bottom: 10px;
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
            box-sizing: border-box; /* Memastikan padding tidak menambah lebar */
        }

        .input-box textarea {
            height: 100px; /* Atur tinggi textarea */
        }

        .submit-button {
            background-color: #4CAF50;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
        }

        .submit-button:hover {
            background-color: #45a049;
        }

    </style>

</script>
</head>
<body>
    <div class="container">
        <div class="input-box">
            <form action="<?php echo url('home/revise_process?'.$link); ?>" method="post">
                <input type="text" name="input1" placeholder="Input 1" readonly="true" value="<?php echo $data['MODULNAME']; ?>"><br>
                <input type="text" name="input2" placeholder="Input Revise Remark" readonly="true" value="<?php echo $data['DOKNUMBER']; ?>"><br>
                <textarea name="remark" placeholder="Input Revise Remark"></textarea><br>
                <button type="submit" name="submit" class="submit-button" >Submit</button>
            </form>
        </div>
    </div>
</body>


</html>
