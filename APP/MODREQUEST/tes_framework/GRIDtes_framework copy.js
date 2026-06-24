Ext.define("TDK.MODREQUEST.tes_framework.GRIDtes_framework", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtes_framework",
  reference: "GRIDtes_framework",
  frame: false,
  border: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  fieldDefaults: {
    labelAlign: "left",
    labelWidth: 90,
    margin: "0 10 5 0",
  },
  items: [
    {
      xtype: "grid",
      pid: "GRIDtes_framework",
      emptyText: "No Matching Records",
      plugins: [
        {
          ptype: "rowexpander",
          rowBodyTpl: new Ext.XTemplate("<div style='padding:10px'>", "<b>Dokumen ID:</b> {dok_id}<br>", "<b>Nama:</b> {nama}<br>", "<b>NIK:</b> {nik}<br>", "</div>"),
        },
        {
          ptype: "filterfield",
        },
      ],
      // plugins: ["filterfield"],
      autoScroll: true,
      flex: 1,
      store: {
        data: [
          //
          { dok_status: "Menunggu Verifikasi HR", dok_id: "MED-260616-001", nik: "2508361R", nama: "AAM AMELIA MARJUKI", anggota_kel: "", nama_kel: "", faskes: "RAWAT INAP" },
          { dok_status: "Dokumen Sudah diverifikasi", dok_id: "MED-260602-001", nik: "1205V194", nama: "DESRIYANTI", anggota_kel: "ANAK 1", nama_kel: "ANJANI DINA PERMANA", faskes: "PENGOBATAN" },
          { dok_status: "Dokumen Sudah diverifikasi", dok_id: "MED-260601-012", nik: "0206B393", nama: "HOLILAH TARMIDZI", anggota_kel: "", nama_kel: "", faskes: "RAWAT INAP" },
          { dok_status: "Dokumen Sudah diverifikasi", dok_id: "MED-260601-011", nik: "1210W596", nama: "AAM AMELIA SUHARJA", anggota_kel: "ANAK 1", nama_kel: "MUHAMMAD ALDEVARO", faskes: "KHITAN, PENGOBATAN" },
          { dok_status: "Dokumen Sudah diverifikasi", dok_id: "MED-260601-007", nik: "1406528B", nama: "ANAH REBING", anggota_kel: "ANAK 1", nama_kel: "MUHAMMAD ADZRIL TAQI", faskes: "KHITAN, PENGOBATAN" },
          { dok_status: "Menunggu Verifikasi HR", dok_id: "MED-260616-006", nik: "1411677E", nama: "SAROH UMAR", anggota_kel: "AYAH KANDUNG", nama_kel: "UMAR", faskes: "PENGOBATAN" },
        ],
      },
      viewConfig: {
        enableTextSelection: true,
      },
      columns: {
        defaults: {
          sortable: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { xtype: "rownumberer", width: 40, filter: false },
          {
            xtype: "actioncolumn",
            width: 40,
            align: "center",
            menuDisabled: true,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/paperclip.ico",
                handler: "GRIDtes_framework_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "DOK. STATUS", dataIndex: "dok_status", width: 180 },
          { header: "Dokumen ID", dataIndex: "dok_id", width: 150 },
          { header: "NIK", dataIndex: "nik", width: 100 },
          { header: "NAMA", dataIndex: "nama", width: 180 },
          { header: "ANGGOTA KELUARGA", dataIndex: "anggota_kel", width: 150 },
          { header: "NAMA KELUARGA", dataIndex: "nama_kel", width: 150 },
          { header: "FASILITAS KESEHATAN", dataIndex: "faskes", width: 150 },
        ],
      },

      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],
  dockedItems: [
    {
      xtype: "toolbar",
      dock: "top",
      items: [
        //
        { xtype: "tbspacer", width: 5 },
        { xtype: "button", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
        "-",
        {
          xtype: "button",
          text: "Input Data",
          pid: "btnew",
          icon: vconfig.getstyle + "icon/add.png",
          tooltip: "Input Data",
          handler: function (btn) {
            var popup = Ext.create("TDK.MODREQUEST.tes_framework.FRMtes_framework");
            popup.show();
          },
        },
        "-",
        { xtype: "datefield", fieldLabel: "Tanggal:", pid: "datesStart", format: "d-M-Y" },
        { xtype: "datefield", fieldLabel: "S/D:", pid: "datesEnd", labelWidth: 30, format: "d-M-Y" },
        "->",
        { xtype: "button", text: "Download Data", pid: "btdownload", icon: vconfig.getstyle + "icon/excel.ico", tooltip: "Download Data" },
      ],
      // other options....
    },
  ],
});
