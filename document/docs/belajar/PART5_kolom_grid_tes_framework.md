# PART 5 — Ubah Kolom Grid (tes_framework)

**Modul:** `tes_framework`
**File:** `GRIDtes_framework.js`
**Tujuan:** Latihan yang sama dengan Part 1, tapi di modul tes_framework yang punya tombol Input PR

---

## Perbedaan tes_framework vs rpt_tes

| | rpt_tes | tes_framework |
|---|---|---|
| Fungsi | Hanya lihat data (read-only) | Bisa input, edit, posting data |
| Toolbar | Refresh + Download | Refresh + Input PR |
| Popup | Read-only, tidak bisa edit | Bisa edit, save, posting |
| Kolom grid | Lebih banyak (paid status, dll) | Lebih sederhana |

---

## Kondisi Awal

Kolom yang tampil di `GRIDtes_framework`:
```
No | Detail | History | STATUS | APPROVAL STATUS | PR NO | PR DATE | REMARK | CURR | AMOUNT | SUPPLIER NAME | SUPPLIER CODE | CREATE BY | CREATE DATE
```

---

## Latihan 1 — Pindah Urutan Kolom

Di `GRIDtes_framework.js`, bagian `columns.items`, pindahkan kolom `PR NO` ke urutan paling atas (setelah action column).

**Ubah dari urutan ini:**
```javascript
{ header: "STATUS",          dataIndex: "PRSTATUS",  width: 65  },
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
{ header: "PR NO",           dataIndex: "PRNUMBER",  width: 90  },
{ header: "PR DATE",         dataIndex: "PRDATE",    width: 80  },
```

**Jadi:**
```javascript
{ header: "PR NO",           dataIndex: "PRNUMBER",  width: 90  },
{ header: "PR DATE",         dataIndex: "PRDATE",    width: 80  },
{ header: "STATUS",          dataIndex: "PRSTATUS",  width: 65  },
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
```

> Urutan kolom di array = urutan tampil di grid dari kiri ke kanan

---

## Checkpoint 1

Buka modul tes_framework. Kolom `PR NO` sekarang ada di posisi paling kiri setelah icon action.

---

## Latihan 2 — Tambah Kolom Baru

Tambahkan kolom `DEPT CODE` di antara `PR DATE` dan `STATUS`:

```javascript
{ header: "PR NO",           dataIndex: "PRNUMBER",    width: 90  },
{ header: "PR DATE",         dataIndex: "PRDATE",      width: 80  },
{ header: "DEPT CODE",       dataIndex: "PRDEPTCODE",  width: 90  },  // TAMBAHAN
{ header: "STATUS",          dataIndex: "PRSTATUS",    width: 65  },
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN",   width: 250 },
```

> Selama `dataIndex` ada di response API, data langsung tampil tanpa ubah backend

---

## Checkpoint 2

Buka modul tes_framework. Kolom `DEPT CODE` muncul di antara `PR DATE` dan `STATUS`.
Kalau kolom kosong, berarti field `PRDEPTCODE` tidak ada di response API — itu normal untuk latihan.

---

## Latihan 3 — Ubah Toolbar: Ganti Text Tombol

Di bagian `dockedItems`, ubah text tombol `Input PR`:

**Ubah:**
```javascript
{ xtype: "button", text: "Input PR", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input PR" },
```

**Jadi:**
```javascript
{ xtype: "button", text: "Buat PR Baru", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Buat Payment Request Baru" },
```

---

## Checkpoint 3

Buka modul tes_framework. Tombol di toolbar berubah tulisannya.
Klik tombol tersebut → popup input PR tetap muncul (karena `pid` tidak diubah, handler tetap terpanggil).

---

## Latihan 4 — Tambah Separator dan Tombol Baru (Non-Fungsional)

Tambahkan tombol kosong untuk latihan memahami struktur toolbar:

```javascript
items: [
  { xtype: "tbspacer", width: 5 },
  { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
  "-",
  { xtype: "button", text: "Buat PR Baru", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Buat Payment Request Baru" },
  "-",
  { xtype: "button", text: "Export", pid: "btexport", icon: vconfig.getstyle + "icon/excel.ico", tooltip: "Export Data" },
],
```

> Tombol `btexport` belum punya handler, tidak akan melakukan apapun saat diklik karena belum didaftarkan di controller

---

## Checkpoint 4

Buka modul tes_framework. Ada tombol `Export` di toolbar.
Klik tombol tersebut → tidak ada yang terjadi (normal, belum ada handler).

---

## Kembalikan ke Semula Setelah Latihan

```javascript
// Kembalikan urutan kolom
{ header: "STATUS",          dataIndex: "PRSTATUS",  width: 65  },
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
{ header: "PR NO",           dataIndex: "PRNUMBER",  width: 90  },
{ header: "PR DATE",         dataIndex: "PRDATE",    width: 80  },

// Hapus kolom DEPT CODE
// Kembalikan text tombol
{ xtype: "button", text: "Input PR", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input PR" },
// Hapus tombol Export
```

**Lanjut ke [Part 6](./PART6_controller_tes_framework.md)**
