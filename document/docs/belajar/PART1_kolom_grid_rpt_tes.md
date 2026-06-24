# PART 1 — Ubah Kolom Grid (rpt_tes)

**Modul:** `rpt_tes`
**File:** `GRIDrpt_tes.js`
**Tujuan:** Belajar mengubah tampilan kolom di grid — ganti judul, ubah lebar, sembunyikan kolom

---

## Kondisi Awal

Buka modul rpt_tes di browser. Kolom yang tampil sekarang:

```
No | Detail | History | PR NO | PR DATE | REMARK | CURR | AMOUNT | STATUS | SUPPLIER NAME | SUPPLIER CODE | APPROVAL STATUS | PAID STATUS | PAID DATE | CREATE BY | CREATE DATE
```

---

## Latihan 1 — Ganti Judul Kolom

Buka `GRIDrpt_tes.js`, cari bagian `columns.items`.

**Ubah ini:**
```javascript
{ header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
{ header: "REMARK", dataIndex: "PRREMARK", width: 200 },
{ header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
```

**Jadi ini:**
```javascript
{ header: "Nomor PR", dataIndex: "PRNUMBER", width: 90 },
{ header: "Keterangan", dataIndex: "PRREMARK", width: 200 },
{ header: "Status Dokumen", dataIndex: "PRSTATUS", width: 90 },
```

> `header` = label tampilan, bebas diganti
> `dataIndex` = nama field dari JSON API, jangan diubah

---

## Checkpoint 1

Buka browser → refresh halaman → buka modul rpt_tes.
Pastikan kolom berubah judulnya. Kalau belum berubah, tekan `Ctrl+Shift+R` (hard refresh).

---

## Latihan 2 — Sembunyikan Kolom

Kolom `SUPPLIER CODE` tidak perlu tampil default. Tambahkan `hidden: true`.

**Ubah:**
```javascript
{ header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100 },
```

**Jadi:**
```javascript
{ header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100, hidden: true },
```

> Kolom tetap ada, bisa dimunculkan user dengan klik kanan header grid → centang kolomnya

---

## Checkpoint 2

Buka modul rpt_tes. Kolom `SUPPLIER CODE` tidak tampil.
Klik kanan di header kolom mana saja → pastikan ada `SUPPLIER CODE` di list → bisa dicentang kembali.

---

## Latihan 3 — Ubah Lebar Kolom dengan flex

Kolom `APPROVAL STATUS` lebarnya fixed 250. Ubah agar mengisi sisa ruang.

**Ubah:**
```javascript
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
```

**Jadi:**
```javascript
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", flex: 1 },
```

> `width: 250` = tetap 250px
> `flex: 1` = mengisi sisa ruang yang tersedia secara dinamis

---

## Checkpoint 3

Buka modul rpt_tes. Coba resize window browser — kolom `APPROVAL STATUS` ikut melebar/menyempit.

---

## Latihan 4 — Ubah pageSize

Di bagian `store`, ubah jumlah data per halaman dari 20 menjadi 10.

**Ubah:**
```javascript
pageSize: 20,
```

**Jadi:**
```javascript
pageSize: 10,
```

---

## Checkpoint 4

Buka modul rpt_tes. Di bagian bawah grid (paging toolbar) akan tampil `Displaying 1 - 10 of ...`.

---

## Kembalikan Semua ke Semula

Setelah semua checkpoint selesai, kembalikan persis seperti sebelumnya:

```javascript
{ header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
{ header: "REMARK", dataIndex: "PRREMARK", width: 200 },
{ header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
{ header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100 },
{ header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
pageSize: 20,
```

**Lanjut ke [Part 2](./PART2_toolbar_rpt_tes.md)**
