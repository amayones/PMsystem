# PART 2 — Tambah Filter di Toolbar (rpt_tes)

**Modul:** `rpt_tes`
**File:** `GRIDrpt_tes.js` + `Crpt_tes.js`
**Tujuan:** Belajar menambahkan komponen di toolbar dan menghubungkannya ke controller

---

## Kondisi Awal

Toolbar sekarang hanya punya 2 item: tombol **Refresh** dan tombol **Download**.

```javascript
// GRIDrpt_tes.js — bagian dockedItems
items: [
  { xtype: "tbspacer", width: 5 },
  { xtype: "button", text: "Refresh", pid: "btrefresh", ... },
  "->",
  { xtype: "button_download", pid: "btdownload", ... },
]
```

---

## Latihan 1 — Tambah Filter Tanggal di Toolbar

Di `GRIDrpt_tes.js`, tambahkan 4 item baru setelah `btrefresh`:

**Ubah bagian items toolbar dari:**
```javascript
items: [
  { xtype: "tbspacer", width: 5 },
  { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
  "->",
  { xtype: "button_download", ...
```

**Jadi:**
```javascript
items: [
  { xtype: "tbspacer", width: 5 },
  { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
  "-",
  { xtype: "label", text: "Date From:", margin: "0 5 0 5" },
  { xtype: "datefield", pid: "dtfrom", format: "Y-m-d", width: 120, value: new Date() },
  { xtype: "label", text: "Date To:", margin: "0 5 0 5" },
  { xtype: "datefield", pid: "dtto", format: "Y-m-d", width: 120, value: new Date() },
  { xtype: "button", text: "Search", pid: "btsearch", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search by Date" },
  "->",
  { xtype: "button_download", ...
```

> `"-"` = garis pemisah vertikal di toolbar
> `xtype: "label"` = teks biasa, tidak bisa diklik
> `xtype: "datefield"` = input tanggal dengan kalender
> `value: new Date()` = nilai default hari ini
> `pid` = ID custom untuk dicari di controller

---

## Checkpoint 1

Buka browser → refresh → buka modul rpt_tes.
Toolbar harus tampilkan: `Refresh | Date From: [___] Date To: [___] [Search] → [Download]`

---

## Latihan 2 — Daftarkan Event Search di Controller

Buka `Crpt_tes.js`, di dalam fungsi `init`, tambahkan 1 baris di `this.control`:

**Ubah:**
```javascript
this.control({
  "GRIDrpt_tes button[pid=btrefresh]": { click: this.btrefresh_click },
});
```

**Jadi:**
```javascript
this.control({
  "GRIDrpt_tes button[pid=btrefresh]": { click: this.btrefresh_click },
  "GRIDrpt_tes button[pid=btsearch]":  { click: this.btsearch_click },
});
```

---

## Latihan 3 — Buat Fungsi btsearch_click

Masih di `Crpt_tes.js`, tambahkan fungsi baru setelah `btrefresh_click`:

```javascript
btsearch_click: function (cmp) {
  try {
    var me = this;
    var Mainmodule = me.getView();
    var GRID      = Mainmodule.query("grid[pid=GRIDrpt_tes]")[0];
    var GRIDpanel = GRID.up("form");
    var dtfrom    = GRIDpanel.query("datefield[pid=dtfrom]")[0];
    var dtto      = GRIDpanel.query("datefield[pid=dtto]")[0];

    if (!dtfrom.getValue()) {
      COMP.TipToast.msgbox("Error", "Isi Date From terlebih dahulu", { cls: "danger", delay: 2000 });
      return false;
    }
    if (!dtto.getValue()) {
      COMP.TipToast.msgbox("Error", "Isi Date To terlebih dahulu", { cls: "danger", delay: 2000 });
      return false;
    }

    var vfrom = moment(dtfrom.getValue()).format("YYYY-MM-DD");
    var vto   = moment(dtto.getValue()).format("YYYY-MM-DD");

    var store = GRID.getStore();
    store.getProxy().extraParams = {
      method:    "read_data",
      date_from: vfrom,
      date_to:   vto,
    };
    store.load();
  } catch (ex) {
    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
  }
},
```

> `GRID.up("form")` = naik ke parent GRIDrpt_tes (Ext.form.Panel)
> `datefield` harus di-query dari GRIDpanel karena ada di dockedItems
> `proxy.extraParams = {...}` = replace total params, bukan merge

---

## Checkpoint 2

Buka modul rpt_tes → pilih tanggal tertentu → klik Search.
Buka browser → F12 → tab Network → lihat request ke `rpt_tes/rpt_tes`.
Pastikan parameter `date_from` dan `date_to` ikut terkirim.

---

## Latihan 4 — Reset saat Refresh

Ubah fungsi `btrefresh_click` yang sudah ada agar reset field tanggal:

**Ubah dari:**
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

**Jadi:**
```javascript
btrefresh_click: function () {
  try {
    var me = this;
    var Mainmodule = me.getView();
    var GRID      = Mainmodule.query("grid[pid=GRIDrpt_tes]")[0];
    var GRIDpanel = GRID.up("form");
    var dtfrom    = GRIDpanel.query("datefield[pid=dtfrom]")[0];
    var dtto      = GRIDpanel.query("datefield[pid=dtto]")[0];
    dtfrom.setValue(new Date());
    dtto.setValue(new Date());
    GRID.getStore().getProxy().extraParams = { method: "read_data" };
    GRID.getStore().load();
  } catch (ex) {
    COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
  }
},
```

---

## Checkpoint 3

Klik Search dengan tanggal tertentu → data terfilter.
Klik Refresh → field tanggal kembali ke hari ini → data tampil semua lagi.

---

## Kembalikan ke Semula Setelah Latihan

Hapus filter tanggal dari toolbar dan kembalikan `btrefresh_click` ke versi semula:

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

**Lanjut ke [Part 3](./PART3_popup_detail_rpt_tes.md)**
