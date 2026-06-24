# Cara Load Data dari Database ke Grid (ExtJS)

## Alur Data

```
GRIDtes_framework.js  →  store.proxy.url
        ↓
web.php  →  POST /{A}/{B}  →  C_home@general
        ↓
Msupplier.php  →  read_data()  →  SELECT * FROM MSUPPLIER
        ↓
return JSON { TotalRows, Rows }
        ↓
tampil di grid
```

---

## Perubahan di GRIDtes_framework.js

### SEBELUM — data statis (hardcoded, tidak dari database)

```javascript
store: {
  data: [
    { dok_status: "Menunggu Verifikasi HR", dok_id: "MED-260616-001", nik: "2508361R" },
    { dok_status: "Dokumen Sudah diverifikasi", dok_id: "MED-260602-001", nik: "1205V194" },
  ],
},
```
> `data: [...]` artinya data ditulis langsung di kode JS, tidak dari database.
> Cocok untuk testing tampilan saja.

---

### SESUDAH — data dari database via API

```javascript
store: {
  // otomatis load data saat grid pertama kali tampil
  autoLoad: true,

  // sorting dilakukan di sisi server (database), bukan di browser
  remoteSort: true,

  // filter dilakukan di sisi server (database), bukan di browser
  remoteFilter: true,

  // jumlah data per halaman
  pageSize: 20,

  proxy: {
    // tipe proxy ajax = ambil data lewat HTTP request
    type: "ajax",

    disableCaching: false,
    noCache: false,

    // kirim JWT token di header untuk autentikasi
    // localStorage.getItem("TDK_JWT") = ambil token yang disimpan saat login
    headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },

    // method HTTP yang dipakai saat read data = POST
    actionMethods: { read: "POST" },

    // URL tujuan request
    // vconfig.service_api = base URL API (misal: http://localhost/petty_cash/apservice/public/)
    // "supplier/suppliers" → {A}=supplier → C_home.php tambahkan "M" di depan → load Msupplier.php
    url: vconfig.service_api + "supplier/suppliers",

    // parameter tambahan yang dikirim ke server
    extraParams: {
      method: "read_data",  // diterima di Msupplier.php sebagai $param['method']
      module: "read_data",  // diterima di Msupplier.php sebagai $param['module']
    },

    reader: {
      type: "json",

      // ambil array data dari field "Rows" di response JSON
      rootProperty: "Rows",

      // ambil total data dari field "TotalRows" untuk keperluan paging
      totalProperty: "TotalRows",

      successProperty: "success",
    },
  },
},
```

---

## Kenapa URL-nya "supplier/suppliers" bukan "Msupplier/Msuppliers"?

Di `web.php`:
```php
$router->post('/{A}/{B}', 'C_home@general');
```

`C_home@general` membaca `{A}` lalu **otomatis menambahkan huruf "M" di depan**:
```php
$modelClass = "\\App\\Models\\" . ucfirst('M' . $A);
```

Contoh:
| URL | {A} | Proses di C_home | Model yang diload |
|-----|-----|------------------|-------------------|
| `supplier/suppliers` | `supplier` | `M` + `supplier` = `Msupplier` | `Msupplier.php` ✅ |
| `Msupplier/Msuppliers` | `Msupplier` | `M` + `Msupplier` = `MMsupplier` | `MMsupplier.php` ❌ |
| `pettycash/pettycashs` | `pettycash` | `M` + `pettycash` = `Mpettycash` | `Mpettycash.php` ✅ |

> Huruf `M` sudah otomatis ditambahkan oleh `C_home.php`, jadi di URL **tidak perlu ditulis**.

---

## Kenapa {B} = "suppliers" bukan "supplier"?

```php
$method = 'read';
if ($A !== $B) {
    $method = 'read';              // A != B → method dipaksa "read"
} else {
    $method = $payload['method'];  // A == B → method dari extraParams
}
```

- `supplier/suppliers` → A != B → method dipaksa `read` → panggil `Msupplier::read()`
- `supplier/supplier` → A == B → method dari extraParams

> Konvensi project ini: **B = A + "s"** supaya A != B dan method otomatis `read`.

---

## File Backend: `apservice/app/Models/Msupplier.php`

```php
// dipanggil oleh C_home.php karena A != B → method = "read"
public static function read($param)
{
    switch ($param['module']) {
        case 'read_data':
            return self::read_data($param); // panggil read_data
    }
}

public static function read_data($param)
{
    // query ke table MSUPPLIER di database
    $query = DB::table("MSUPPLIER")->select("*");

    // jika ada filter dari grid, tambahkan WHERE ke query
    if (array_key_exists('filter', $param)) {
        $keyval = json_decode($param['filter'], true);
        foreach ($keyval as $val) {
            $query->where($val['property'], 'LIKE', '%' . $val['value'] . '%');
        }
    }

    // clone query untuk hitung total (supaya limit tidak mempengaruhi count)
    $tempdb = clone $query;
    $count = $tempdb->count();

    // batasi data sesuai pageSize dan halaman (untuk paging)
    if (array_key_exists('limit', $param)) {
        $query->limit($param['limit'])->offset($param['start']);
    }

    // sorting
    if (array_key_exists('sort', $param)) {
        $keyval = json_decode($param['sort'], true);
        foreach ($keyval as $val) {
            $query->orderBy($val['property'], $val['direction']);
        }
    }

    $rows = $query->get();

    // return JSON dengan format yang dibaca oleh store di frontend
    return json_encode([
        'TotalRows' => $count,  // dibaca oleh totalProperty di reader
        'Rows'      => $rows    // dibaca oleh rootProperty di reader
    ]);
}
```

---

## Columns — sesuaikan dengan field dari table MSUPPLIER

```javascript
columns: {
  defaults: {
    sortable: true,
    filter: { xtype: "textfield" }, // tiap kolom bisa difilter
  },
  items: [
    // nomor urut otomatis
    { xtype: "rownumberer", width: 40, filter: false },

    // kolom data dari table MSUPPLIER
    // header    = judul kolom yang tampil di grid
    // dataIndex = nama field dari response JSON (harus sama dengan nama kolom di database)
    { header: "KODE",       dataIndex: "SUPCODE",    width: 100 },
    { header: "SHORT NAME", dataIndex: "SUPSNAME",   width: 150 },
    { header: "NAMA",       dataIndex: "SUPNAME",    width: 250 },
    { header: "ALAMAT",     dataIndex: "SUPADDRESS", width: 250 },
    { header: "KOTA",       dataIndex: "SUPCITY",    width: 100 },
    { header: "TELEPON",    dataIndex: "SUPPHONE1",  width: 120 },
    { header: "EMAIL",      dataIndex: "SUPEMAIL",   width: 180 },
  ],
},
```

---

## Ringkasan File

| File | Lokasi | Fungsi |
|------|--------|--------|
| `GRIDtes_framework.js` | `APP/MODREQUEST/tes_framework/` | Tampilan grid + konfigurasi store |
| `Msupplier.php` | `apservice/app/Models/` | Query ke database table MSUPPLIER |
| `C_home.php` | `apservice/app/Http/Controllers/` | Jembatan request ke model |
| `web.php` | `apservice/routes/` | Definisi route API |
| `.env` | `apservice/` | Konfigurasi koneksi database |
