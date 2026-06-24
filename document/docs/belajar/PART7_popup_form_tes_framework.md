# PART 7 — Ubah Popup Form Input (tes_framework)

**Modul:** `tes_framework`
**File:** `FRMtes_framework.js`
**Tujuan:** Belajar mengubah tampilan popup input yang bisa edit data

---

## Perbedaan FRMtes_framework vs FRMrpt_tes

| | FRMtes_framework | FRMrpt_tes |
|---|---|---|
| Mode | Bisa edit (fieldinput) | Read-only (fieldlock) |
| Toolbar | Save, Posting, Reject, Preview Approval, Preview | Download, Preview |
| Field DEPARTMENT | Combobox (bisa pilih) | Textfield (read-only) |
| Grid item | Bisa edit cell, ada tombol hapus | Read-only |
| Upload | Ada tombol upload PDF | Tidak ada |

> `fieldCls: "fieldinput"` = field berwarna putih, bisa diedit
> `fieldCls: "fieldlock"` = field berwarna abu-abu, tidak bisa diedit

---

## Latihan 1 — Ubah Lebar Popup

Di baris awal `FRMtes_framework.js`:

**Ubah:**
```javascript
width:  mainpanel.getWidth() * 0.95,
height: mainpanel.getHeight() * 0.95,
```

**Jadi:**
```javascript
width:  mainpanel.getWidth() * 0.85,
height: mainpanel.getHeight() * 0.85,
```

> `mainpanel.getWidth()` = lebar total layar aplikasi
> `* 0.85` = 85% dari lebar layar

---

## Checkpoint 1

Klik Input PR → popup terbuka lebih kecil dari sebelumnya.

---

## Latihan 2 — Ubah minValue Date Request

Field `REQUEST DATE` sekarang punya `minValue: new Date()` artinya tidak bisa pilih tanggal lampau.
Hapus batasan itu:

**Ubah:**
```javascript
{ xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d", minValue: new Date() },
```

**Jadi:**
```javascript
{ xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d" },
```

---

## Checkpoint 2

Klik Input PR → coba pilih tanggal yang sudah lewat di field REQUEST DATE → sekarang bisa dipilih.

---

## Latihan 3 — Ubah Default Currency

Field `PRCURR` (Currency combobox) punya default value `"IDR"`.

**Ubah:**
```javascript
value: "IDR",
```

**Jadi:**
```javascript
value: "USD",
```

---

## Checkpoint 3

Klik Input PR → field Currency langsung terisi `USD` bukan `IDR`.

---

## Latihan 4 — Ubah Teks Tombol di Toolbar Popup

Di `dockedItems` popup, ubah beberapa teks tombol:

**Ubah:**
```javascript
{ xtype: "button", text: "Save",    pid: "btsavepr",  ... },
{ xtype: "button", text: "Posting", pid: "btposting", ... },
{ xtype: "button", text: "Reject",  pid: "btdelete",  ... },
```

**Jadi:**
```javascript
{ xtype: "button", text: "Simpan",  pid: "btsavepr",  ... },
{ xtype: "button", text: "Posting", pid: "btposting", ... },
{ xtype: "button", text: "Tolak",   pid: "btdelete",  ... },
```

> `pid` tidak diubah, jadi handler di controller tetap berjalan

---

## Checkpoint 4

Klik Input PR → teks tombol di toolbar popup berubah tapi fungsinya tetap sama.

---

## Latihan 5 — Lihat Perbedaan fieldinput vs fieldlock

Di form header, ubah field `PRREMARK` dari `fieldinput` ke `fieldlock`:

**Ubah:**
```javascript
{ xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", labelWidth: 130, width: 500, fieldCls: "fieldinput", readOnly: false, value: "" },
```

**Jadi:**
```javascript
{ xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", labelWidth: 130, width: 500, fieldCls: "fieldlock", readOnly: true, value: "" },
```

---

## Checkpoint 5

Klik Input PR → field REMARK sekarang abu-abu dan tidak bisa diedit.
Ini bukan kondisi yang diinginkan — segera kembalikan ke semula.

---

## Kembalikan Semua ke Semula

```javascript
width:  mainpanel.getWidth() * 0.95,
height: mainpanel.getHeight() * 0.95,

// Kembalikan minValue
format: "Y-m-d", minValue: new Date()

// Kembalikan value currency
value: "IDR",

// Kembalikan teks tombol
text: "Save"
text: "Reject"

// Kembalikan REMARK
fieldCls: "fieldinput", readOnly: false,
```

**Lanjut ke [Part 8](./PART8_ringkasan.md)**
