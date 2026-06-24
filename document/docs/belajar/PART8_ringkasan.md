# PART 8 — Ringkasan & Cheat Sheet

Selamat — kamu sudah selesai semua part latihan.
Halaman ini adalah referensi cepat yang bisa kamu lihat kapanpun.

---

## Struktur File Setiap Modul

```
nama_modul/
├── nama_modul.js     → entry point, daftarkan requires dan controller
├── GRIDnama_modul.js → tampilan grid utama + toolbar + store
├── FRMnama_modul.js  → popup detail/input (window)
├── Cnama_modul.js    → controller, semua logika dan event handler
└── popup_history.js  → popup riwayat dokumen
```

---

## Cheat Sheet — Yang Sering Diubah

### Kolom Grid
```javascript
{ header: "JUDUL",   dataIndex: "FIELD_API", width: 100 }      // lebar tetap
{ header: "JUDUL",   dataIndex: "FIELD_API", flex: 1 }         // mengisi sisa ruang
{ header: "JUDUL",   dataIndex: "FIELD_API", hidden: true }    // disembunyikan default
{ header: "JUDUL",   dataIndex: "FIELD_API", align: "right" }  // rata kanan
```

### Toolbar
```javascript
"-"   // garis pemisah vertikal
"->"  // mendorong item berikutnya ke kanan
{ xtype: "tbspacer", width: 5 }   // spasi kosong
{ xtype: "label",    text: "..." } // teks biasa
{ xtype: "datefield", pid: "...", format: "Y-m-d", value: new Date() }
{ xtype: "button",   text: "...", pid: "...", icon: vconfig.getstyle + "icon/nama.ico" }
```

### Field di Form
```javascript
fieldCls: "fieldinput"  // putih, bisa diedit
fieldCls: "fieldlock"   // abu-abu, read-only
readOnly: true/false
hidden: true/false
```

### Daftarkan Event di Controller
```javascript
this.control({
  "GRIDnama_modul button[pid=nama_pid]": { click: this.nama_fungsi },
});
```

### Query Komponen
```javascript
var me           = this;
var Mainmodule   = me.getView();                                          // panel utama
var GRID         = Mainmodule.query("grid[pid=GRIDnama]")[0];             // cari grid
var GRIDpanel    = GRID.up("form");                                       // naik ke parent form
var field        = GRIDpanel.query("datefield[pid=dtfrom]")[0];           // cari field di parent
var FRMmain      = cmp.up("window");                                      // naik ke window
var FRM          = FRMmain.query("form")[0];                              // cari form
var dtval        = FRM.getValues(false, false, false, true);              // ambil semua nilai form
FRM.getForm().setValues({ FIELD: "nilai" });                              // set nilai ke form
```

### Hit API
```javascript
var params = Ext.encode({
  method: "process_data",
  module: "show_data",
  vdata:  Ext.encode(vdt),
  vitem:  "{}",
});
var hasil = COMP.run.getservice(vconfig.service_api + "endpoint/endpoint", params, "POST", me.var_global.jwt);
hasil.then(function (content) {
  var val = Ext.decode(content, true)[0];
  if (val.success === "true") {
    // berhasil
  } else {
    COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 2000 });
  }
}, this);
```

### Reload Store Grid
```javascript
GRID.getStore().load();

// Reload dengan extraParams
GRID.getStore().getProxy().extraParams = { method: "read_data" };
GRID.getStore().load();
```

### Notifikasi
```javascript
COMP.TipToast.msgbox("Success", "pesan", { cls: "success", delay: 2000 });
COMP.TipToast.msgbox("Error",   "pesan", { cls: "danger",  delay: 2000 });
COMP.TipToast.msgbox("Info",    "pesan", { cls: "info",    delay: 2000 });
```

### Konfirmasi Dialog
```javascript
Ext.MessageBox.confirm("Judul", "Pertanyaan?", function (button) {
  if (button === "yes") {
    // lakukan sesuatu
  }
}, this);
```

---

## Urutan Belajar yang Disarankan

```
Part 1  → Ubah kolom grid rpt_tes           (paling mudah)
Part 2  → Tambah filter toolbar rpt_tes     (mulai kenal controller)
Part 3  → Ubah popup detail rpt_tes         (belajar layout)
Part 4  → Pahami controller rpt_tes         (baca alur kode)
Part 5  → Ubah kolom grid tes_framework     (repetisi Part 1 di modul lain)
Part 6  → Pahami controller tes_framework   (controller lebih kompleks)
Part 7  → Ubah popup form tes_framework     (belajar form editable)
Part 8  → Ringkasan ini                     (referensi)
```

---

## Tips Debug

1. **F12 → Console** — lihat error JavaScript
2. **F12 → Network** — lihat request ke API, cek params yang dikirim dan response yang diterima
3. Tambahkan `console.log(variabel)` untuk inspect nilai variabel
4. Kalau perubahan tidak tampil → tekan `Ctrl+Shift+R` (hard refresh, clear cache)
5. Kalau error `Cannot read properties of undefined` → variabel null, cek query/selector
