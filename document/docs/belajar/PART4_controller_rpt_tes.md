# PART 4 — Pahami Controller (rpt_tes)

**Modul:** `rpt_tes`
**File:** `Crpt_tes.js`
**Tujuan:** Belajar membaca alur fungsi di controller dan cara memodifikasinya

---

## Peta Fungsi Controller Sekarang

```
init()
├── this.control → daftarkan event klik tombol ke fungsi
├── this.var_global → simpan JWT dan profile user
└── this.renderpage() → dipanggil saat modul pertama dibuka

formatamount(value) → format angka jadi "1,234,567.89"
formatqty(value)    → format angka jadi "1,234"
renderpage()        → kosong, placeholder

btrefresh_click()           → klik Refresh → reload store grid
GRIDrpt_tes_itemclick()     → klik icon detail → buka popup FRMrpt_tes
GRIDrpt_tes_historyclick()  → klik icon paperclip → buka popup_history
btviewpdf_click()           → klik Preview di popup → tampilkan PDF
```

---

## Cara Kerja `this.control`

```javascript
this.control({
  "GRIDrpt_tes button[pid=btrefresh]": { click: this.btrefresh_click },
});
```

Artinya: di dalam komponen `GRIDrpt_tes`, cari `button` yang punya `pid=btrefresh`, ketika diklik, jalankan `btrefresh_click`.

> Selector ini mirip CSS. `GRIDrpt_tes` = parent, `button[pid=btrefresh]` = child yang dicari.

---

## Cara Kerja `btrefresh_click`

```javascript
btrefresh_click: function () {
  var me = this;
  var Mainmodule = me.getView();                          // ambil panel utama modul
  var GRID = Mainmodule.query("grid[pid=GRIDrpt_tes]")[0]; // cari grid by pid
  GRID.getStore().load();                                  // reload data dari API
},
```

`me.getView()` = ambil komponen root yang dikelola controller ini, yaitu `rpt_tes` panel.
`query("grid[pid=GRIDrpt_tes]")[0]` = cari grid di dalamnya, ambil index 0.

---

## Latihan 1 — Tambah Console Log di btrefresh_click

Ini cara paling sederhana untuk verifikasi fungsi dipanggil.

**Ubah `btrefresh_click`:**
```javascript
btrefresh_click: function () {
  try {
    var me = this;
    var Mainmodule = me.getView();
    var GRID = Mainmodule.query("grid[pid=GRIDrpt_tes]")[0];
    console.log("btrefresh_click dipanggil");
    console.log("Total record sebelum reload:", GRID.getStore().getCount());
    GRID.getStore().load();
  } catch (ex) {
    COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
  }
},
```

---

## Checkpoint 1

Buka modul rpt_tes → F12 → tab Console.
Klik tombol Refresh → di console muncul `btrefresh_click dipanggil` dan jumlah record.

---

## Latihan 2 — Tambah Notifikasi Setelah Reload

Di `btrefresh_click`, tambahkan callback setelah load berhasil:

```javascript
GRID.getStore().load({
  callback: function (records, operation, success) {
    if (success) {
      COMP.TipToast.msgbox("Info", "Data berhasil dimuat: " + records.length + " record", { cls: "success", delay: 2000 });
    }
  }
});
```

Ganti `GRID.getStore().load()` dengan kode di atas.

---

## Checkpoint 2

Klik Refresh → muncul notifikasi berisi jumlah record yang dimuat.

---

## Cara Kerja `GRIDrpt_tes_itemclick`

```javascript
GRIDrpt_tes_itemclick: function (xgrid, rowIndex) {
  xgrid.getSelectionModel().select(rowIndex);   // highlight baris yang diklik
  var vdt = xgrid.getStore().getAt(rowIndex).data; // ambil data baris

  var popup = Ext.create("TDK.MODREQUEST.rpt_tes.FRMrpt_tes"); // buat popup
  var btviewpdf = popup.query("button[pid='btviewpdf']")[0];
  btviewpdf.on("click", this.btviewpdf_click, this);           // attach handler

  // ... persiapan popup ...

  var params = Ext.encode({ method: "process_data", module: "show_data", vdata: Ext.encode(vdt), vitem: "{}" });
  var hasil = COMP.run.getservice(url, params, "POST", jwt);   // hit API
  hasil.then(function (content) {                               // handle response
    var val = Ext.decode(content, true)[0];
    if (val.success === "true") {
      FRM.getForm().setValues({ PRNUMBER: vheader.PRNUMBER, ... }); // isi form
      return popup.show();                                           // tampilkan popup
    }
  });
}
```

---

## Latihan 3 — Tambah Console Log di itemclick

Tambahkan console.log untuk lihat data baris yang diklik:

```javascript
GRIDrpt_tes_itemclick: function (xgrid, rowIndex) {
  try {
    xgrid.getSelectionModel().select(rowIndex);
    var vdt = xgrid.getStore().getAt(rowIndex).data;
    console.log("Data baris yang diklik:", vdt);          // tambahkan ini
    console.log("PR NUMBER:", vdt.PRNUMBER);              // tambahkan ini
    // ... sisa kode tidak diubah ...
```

---

## Checkpoint 3

Klik icon detail di salah satu baris → F12 Console → lihat isi object data baris tersebut.
Ini cara paling cepat untuk tahu field apa saja yang tersedia dari API.

---

## Kembalikan ke Semula Setelah Latihan

Hapus semua `console.log` yang ditambahkan.
Kembalikan `btrefresh_click` ke versi original:
```javascript
btrefresh_click: function () {
  try {
    var me = this;
    var Mainmodule = me.getView();
    var GRID = Mainmodule.query("grid[pid=GRIDrpt_tes]")[0];
    GRID.getStore().load();
  } catch (ex) {
    COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
  }
},
```

**Lanjut ke [Part 5](./PART5_kolom_grid_tes_framework.md)**
