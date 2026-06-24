# PART 3 — Ubah Popup Detail (rpt_tes)

**Modul:** `rpt_tes`
**File:** `FRMrpt_tes.js`
**Tujuan:** Belajar membaca struktur layout popup dan mengubah tampilan field di dalamnya

---

## Struktur Layout Popup Sekarang

```
Window FRMrpt_tes
│
├── toolbar (dockedItems) → [Download] [-] [Preview]
│
└── items
    ├── form (layout hbox → 3 kolom)
    │   ├── container KIRI (layout vbox)
    │   │   ├── PR NUMBER + STATUS
    │   │   ├── DEPARTMENT
    │   │   ├── REQUEST DATE + DUE DATE
    │   │   └── CURRENCY + AMOUNT
    │   ├── container TENGAH (layout vbox, flex:1)
    │   │   ├── VENDOR/SUPPLIER
    │   │   ├── PO/INVOICE
    │   │   ├── REMARK
    │   │   └── LAMPIRAN (hidden)
    │   └── panel KANAN → gambar lampiran (klik untuk buka PDF)
    │
    ├── tbspacer (jarak 5px)
    │
    └── grid GRIDrpt_tes_item
        ├── kolom: No | GL ACCOUNT | GL DESC | COST CENTER | DESCRIPTION | AMOUNT
        └── bbar: field TOTAL
```

> `hbox` = susun kiri ke kanan
> `vbox` = susun atas ke bawah
> `flex: 1` = mengisi sisa ruang

---

## Latihan 1 — Ubah Judul Popup

Di `FRMrpt_tes.js` baris ke-5:

**Ubah:**
```javascript
title: "Payment Request Detail",
```

**Jadi:**
```javascript
title: "Detail Dokumen PR",
```

---

## Checkpoint 1

Klik icon detail (grid.png) di salah satu baris grid.
Judul popup harus berubah menjadi `Detail Dokumen PR`.

---

## Latihan 2 — Ubah Label Field di Form

Di container KIRI, ubah `fieldLabel` beberapa field:

**Ubah:**
```javascript
{ xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", ... },
{ xtype: "datefield", fieldLabel: "DUE DATE",     name: "PRSUPDUEDATE", ... },
```

**Jadi:**
```javascript
{ xtype: "datefield", fieldLabel: "Tgl Request", name: "PRDATE", ... },
{ xtype: "datefield", fieldLabel: "Tgl Jatuh Tempo", name: "PRSUPDUEDATE", ... },
```

> `fieldLabel` = label tampilan di kiri field, bebas diganti
> `name` = nama field untuk `setValues` dan `getValues`, jangan diubah

---

## Checkpoint 2

Buka popup detail. Label tanggal harus berubah.

---

## Latihan 3 — Ubah Label TOTAL di bbar Grid

Di bagian `bbar` grid item:

**Ubah:**
```javascript
{ xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "TOTAL", labelWidth: 75, ...
```

**Jadi:**
```javascript
{ xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "Terbilang", labelWidth: 90, ...
```

---

## Checkpoint 3

Buka popup detail yang punya item. Di bawah grid, label berubah dari `TOTAL` ke `Terbilang`.

---

## Latihan 4 — Tambah Kolom di Grid Item

Di `columns.items` grid `GRIDrpt_tes_item`, tambahkan kolom `SEQNO` setelah rownumberer:

**Ubah dari:**
```javascript
items: [
  { xtype: "rownumberer", width: 40, filter: false },
  { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", width: 100 },
```

**Jadi:**
```javascript
items: [
  { xtype: "rownumberer", width: 40, filter: false },
  { header: "SEQ", dataIndex: "SEQNO", width: 50, align: "center" },
  { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", width: 100 },
```

---

## Checkpoint 4

Buka popup detail. Grid item sekarang punya kolom `SEQ` di posisi pertama setelah nomor baris.

---

## Kembalikan ke Semula Setelah Latihan

```javascript
title: "Payment Request Detail",

fieldLabel: "REQUEST DATE"
fieldLabel: "DUE DATE"

fieldLabel: "TOTAL", labelWidth: 75,

// hapus kolom SEQ
```

**Lanjut ke [Part 4](./PART4_controller_rpt_tes.md)**
