<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Petty Cash Revise</title>
    <link rel="stylesheet" href="css/revise.css" />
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
