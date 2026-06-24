# PART 6 — Pahami Controller (tes_framework)

**Modul:** `tes_framework`
**File:** `Ctes_framework.js`
**Tujuan:** Belajar membaca alur fungsi controller yang lebih kompleks karena ada input/save/posting

---

## Peta Fungsi Controller

```
init()
├── daftarkan: btnew → btnew_click
├── daftarkan: btrefresh → btrefresh_click
└── renderpage()

formatamount / formatqty → helper format angka

renderpage()              → kosong, placeholder

btnew_click()             → klik "Input PR" → buka popup kosong
btrefresh_click()         → klik Refresh → reload grid
btsavepr_click()          → klik Save di popup → kirim data ke API
btsearch_vendor_click()   → klik cari vendor → buka popup supplier
btnew_input_click()       → klik "New Input" di popup → reset form
btadditem_click()         → klik "Add Part" → tambah baris baru di grid item
GRIDtes_framework_itemclick()    → klik icon detail → buka popup isi data
btsaveposting_click()     → klik Posting → konfirmasi lalu posting
itempart_edit_qty()       → setelah edit cell di grid item
btrejectdokumen_click()   → klik Reject → konfirmasi lalu reject
btpdf_click()             → klik Preview → tampilkan PDF
GRIDtes_framework_historyclick() → klik icon paperclip → buka history
storeListener()           → dipanggil saat store item berubah → hitung total
```

---

## Alur Saat Klik "Input PR"

```
btnew_click()
  ↓
deselectAll() — clear pilihan di grid
  ↓
Ext.create("FRMtes_framework") — buat popup
  ↓
attach semua handler ke tombol-tombol di popup
  ↓
hit API pettycash/pettycash (module: "template") — ambil template kosong
  ↓
hasil.then → isi form kosong + load combobox department
  ↓
popup.show() — tampilkan popup
```

---

## Alur Saat Klik "Save" di Popup

```
btsavepr_click()
  ↓
validasi: PRSTATUS, PRSUPCODE, PRCURR, PRREMARK, PRDEPTCODE
  ↓
kumpulkan data item dari GRIDtes_framework_item
  ↓
validasi: GL_ACCOUNT, CC_NO, ITEM_DESCRIPTION, CURR_AMOUNT
  ↓
hit API pettycash/pettycash (module: "create" atau "update")
  ↓
hasil.then → isi PRNUMBER, PRID, PRSTATUS ke form
           → reload grid utama
```

---

## Latihan 1 — Tambah Validasi Baru di btsavepr_click

Sekarang form tidak validasi `PRPOINVOICE` (PO/Invoice). Tambahkan validasi:

Di `btsavepr_click`, setelah validasi `PRDEPTCODE`, tambahkan:

```javascript
if (vdt.PRDEPTCODE === "" || vdt.PRDEPTCODE === null) {
  COMP.TipToast.msgbox("Error", "Choose department first", { cls: "danger", delay: 2000 });
  return false;
}

// TAMBAHKAN INI
if (vdt.PRPOINVOICE === "" || vdt.PRPOINVOICE === null) {
  COMP.TipToast.msgbox("Error", "Input PO/Invoice first", { cls: "danger", delay: 2000 });
  return false;
}
```

---

## Checkpoint 1

Buka modul tes_framework → klik Input PR → isi semua field tapi kosongkan PO/Invoice → klik Save.
Harus muncul pesan error `Input PO/Invoice first`.

---

## Latihan 2 — Ubah Pesan Konfirmasi Posting

Di `btsaveposting_click`, ubah teks konfirmasi:

**Ubah:**
```javascript
Ext.MessageBox.confirm(
  "Confirm Posting Data",
  "Data that has been posted cannot be changed again",
  ...
```

**Jadi:**
```javascript
Ext.MessageBox.confirm(
  "Konfirmasi Posting",
  "Data yang sudah diposting tidak dapat diubah kembali. Lanjutkan?",
  ...
```

---

## Checkpoint 2

Buka popup PR yang sudah ada datanya → klik Posting → kotak konfirmasi muncul dengan teks baru.

---

## Latihan 3 — Pahami storeListener

Fungsi `storeListener` dipanggil otomatis setiap kali data di grid item berubah (tambah/hapus baris).

```javascript
storeListener: function (cmp, rec) {
  var FRMmain = cmp.up("window");
  var VTOTAL_AMOUNT = 0;
  var PRAMOUNT     = FRMmain.query("[name=PRAMOUNT]")[0];     // field total di form
  var PR_TERBILANG = FRMmain.query("[name=PR_TERBILANG]")[0]; // field terbilang

  Ext.each(rec.data.items, function (item) {
    VTOTAL_AMOUNT += parseFloat(item.data.CURR_AMOUNT);       // jumlahkan semua amount
  });

  PRAMOUNT.setValue(VTOTAL_AMOUNT);                           // set ke field AMOUNT
  PR_TERBILANG.setValue(COMP.run.getterbilang_idr_to_usd(VTOTAL_AMOUNT)); // terbilang
}
```

Tambahkan console.log untuk lihat kapan fungsi ini dipanggil:

```javascript
storeListener: function (cmp, rec) {
  console.log("storeListener dipanggil, jumlah item:", rec.data.items.length);
  // ... sisa kode tidak diubah
```

---

## Checkpoint 3

Buka popup Input PR → tambah beberapa item → lihat di Console.
Setiap kali tambah atau hapus item, `storeListener dipanggil` muncul di console.

---

## Kembalikan ke Semula Setelah Latihan

```javascript
// Hapus validasi PRPOINVOICE yang ditambahkan

// Kembalikan pesan konfirmasi posting
"Confirm Posting Data",
"Data that has been posted cannot be changed again",

// Hapus console.log di storeListener
```

**Lanjut ke [Part 7](./PART7_popup_form_tes_framework.md)**
