var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.tes_framework.FRMtes_framework", {
  extend: "Ext.window.Window",
  alias: "widget.FRMtes_framework",
  reference: "FRMtes_framework",
  modal: true,
  title: "Edit Klaim Medikal: MED-260616-001",
  closeAction: "destroy",
  centered: true,
  // controller: "Ctes_framework",
  //y: -110,
  width: mainpanel.getWidth() * 0.95,
  height: mainpanel.getHeight() * 0.95,
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "container",
      layout: { type: "vbox", pack: "start", align: "stretch" },
      flex: 1,
      scrollable: "y",
      items: [
        // container atas
        {
          xtype: "container",
          layout: { type: "hbox", pack: "start", align: "middle" },
          padding: "10 10 10 10",
          margin: "10 10 10 10",
          height: 150,
          style: "border-radius:3px; box-shadow:0 2px 6px rgba(0,0,0,0.70);",
          items: [
            // image
            {
              xtype: "panel",
              layout: { type: "vbox", pack: "start", align: "stretch" },
              width: 130,
              height: 130,
              margin: "0 10 0 0",
              items: [
                {
                  xtype: "image",
                },
              ],
            },

            // display field kiri
            {
              xtype: "container",
              layout: { type: "vbox", pack: "start" },
              defaults: {
                margin: 0,
                padding: 0,
              },
              flex: 1,
              items: [
                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "nik",
                  fieldLabel: "NIK",
                  value: ": " + "2508361R",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                },
                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "nama",
                  fieldLabel: "Nama",
                  value: ": AAM AMELIA MARJUKI",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                },

                // container double displayfield
                {
                  xtype: "container",
                  layout: { type: "hbox", pack: "start", align: "stretch" },
                  flex: 1,
                  items: [
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "jabatan",
                      fieldLabel: "Jabatan",
                      value: ": OPERATOR",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                    { xtype: "tbspacer", width: 20 },
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "golongan",
                      fieldLabel: "Golongan",
                      value: ": GOLONGAN 1",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                  ],
                },

                // container double displayfield
                {
                  xtype: "container",
                  layout: { type: "hbox", pack: "start", align: "stretch" },
                  margin: "0 5 0 0",
                  flex: 1,
                  items: [
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "divisi",
                      fieldLabel: "Divisi",
                      value: ": PRODUCTION",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                    { xtype: "tbspacer", width: 20 },
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "department",
                      fieldLabel: "Department",
                      value: ": PROD. FA LINE",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                  ],
                },
                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "seksi",
                  fieldLabel: "Seksi / Sub",
                  value: ": FA DHS PROBOXX  B19.B.IDL",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; padding:0; padding-bottom:1px;",
                },
              ],
            },

            // display field kanan
            {
              xtype: "container",
              layout: { type: "vbox" },
              defaults: {
                margin: "0 0 0 30",
                padding: 0,
              },
              flex: 1,
              items: [
                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "area_kerja",
                  fieldLabel: "Area Kerja",
                  value: ": FINAL ASSY DHS PROBOX",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                },
                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "lok_sub",
                  fieldLabel: "Lokasi / Sub",
                  value: ": FA IDL  B19 IDL  MATERIAL SUPPLY",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                },

                {
                  xtype: "displayfield",
                  cls: "df-borderline",
                  name: "costcenter",
                  fieldLabel: "Costcenter",
                  value: ": EG11830006  FA D-PROBOX:B19",
                  flex: 1,
                  labelAlign: "left",
                  labelSeparator: "",
                  labelStyle: "font-weight:600; line-height:14px;",
                  fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                },

                // container double displayfield
                {
                  xtype: "container",
                  layout: { type: "hbox", pack: "start", align: "stretch" },
                  flex: 1,
                  items: [
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "shift",
                      fieldLabel: "Shift",
                      value: ": B",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                    { xtype: "tbspacer", width: 20 },
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "dlidl_pafa",
                      fieldLabel: "DLIDL / PAFA",
                      value: ": DL  FA",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                  ],
                },

                // container double displayfield
                {
                  xtype: "container",
                  layout: { type: "hbox", pack: "start", align: "stretch" },
                  flex: 1,
                  items: [
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "st_pekerja",
                      fieldLabel: "St. Pekerja",
                      value: ": KONTRAK 1",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                    { xtype: "tbspacer", width: 20 },
                    {
                      xtype: "displayfield",
                      cls: "df-borderline",
                      name: "tgl_awal_kerja",
                      fieldLabel: "Tgl. Awal Kerja",
                      value: ": 2025-08-15",
                      flex: 1,
                      labelAlign: "left",
                      labelSeparator: "",
                      labelStyle: "font-weight:600; line-height:14px;",
                      fieldStyle: "border-bottom:0.3px solid #000; font-weight:500; line-height:14px; padding:0; padding-bottom:1px;",
                    },
                  ],
                },
              ],
            },

            // container jarak
            {
              xtype: "container",
              layout: { type: "vbox" },
              defaults: {
                margin: 0,
                padding: 0,
              },
              flex: 1,
            },
          ],
        },

        // container bawah
        {
          xtype: "form",
          frame: false,
          border: false,
          margin: "10 10 10 10",
          layout: { type: "hbox", pack: "start", align: "stretch" },
          minHeight: 450,
          items: [
            // container fieldset kiri
            {
              xtype: "container",
              layout: { type: "vbox", pack: "start", align: "stretch" },
              flex: 1,
              margin: "0 5 5 0",
              defaults: { margin: "0 5 0 0" },
              items: [
                // fieldset Informasi Medikal
                {
                  xtype: "fieldset",
                  title: "Informasi Medikal",
                  layout: { type: "vbox", pack: "start", align: "stretch" },
                  // flex: 1,
                  height: 265,
                  defaults: {
                    margin: 2,
                  },
                  items: [
                    // container dok. id + verify user
                    {
                      xtype: "container",
                      layout: { type: "hbox", pack: "start", align: "stretch" },
                      items: [
                        //
                        { xtype: "textfield", fieldLabel: "Dokumen ID:", name: "dok_id", value: "MED-260616-001", fieldCls: "fieldlock", readOnly: true },
                        { xtype: "tbspacer", flex: 1 },
                        { xtype: "textfield", fieldLabel: "Verify User:", name: "verify_user", fieldCls: "fieldlock", readOnly: true },
                      ],
                    },

                    // container tgl. medikal + verify date
                    {
                      xtype: "container",
                      layout: { type: "hbox", pack: "start", align: "stretch" },
                      items: [
                        //
                        { xtype: "datefield", fieldLabel: "Tgl Medikal:", name: "tgl_medikal", value: new Date(2026, 5, 16), fieldCls: "fieldinput", format: "d-M-Y", afterLabelTextTpl: '<span style="color:red"> *</span>' },
                        { xtype: "tbspacer", flex: 1 },
                        { xtype: "textfield", fieldLabel: "Verify Date:", name: "verify_date", fieldCls: "fieldlock", readOnly: true },
                      ],
                    },

                    // radiogroup
                    {
                      xtype: "radiogroup",
                      fieldLabel: "Untuk:",
                      columns: 2,
                      vertical: false,
                      items: [
                        {
                          boxLabel: "Karyawan",
                          name: "untuk",
                          inputValue: "1",
                          checked: true,
                        },
                        {
                          boxLabel: "Keluarga",
                          name: "untuk",
                          inputValue: "2",
                        },
                      ],
                    },

                    // combobox
                    {
                      xtype: "combobox",
                      store: {
                        fields: ["id", "nama"],
                        data: [
                          { id: 1, nama: "RSUD A" },
                          { id: 2, nama: "RSUD B" },
                          { id: 3, nama: "RSUD C" },
                          { id: 4, nama: "Lainnya" },
                        ],
                      },
                      value: 4,
                      valueField: "id",
                      displayField: "nama",
                      fieldLabel: "Faskes Medikal:",
                      name: "faskes_medikal",
                      fieldCls: "fieldinput",
                      afterLabelTextTpl: '<span style="color:red"> *</span>',
                    },

                    // textfield
                    { xtype: "textfield", fieldLabel: "Faskes Lainnya:", name: "faskes_lainnya", fieldCls: "fieldinput", value: "RSUD ABC", afterLabelTextTpl: '<span style="color:red"> *</span>' },
                    { xtype: "textfield", fieldLabel: "Nominal Kwitansi:", name: "nominal_kwitansi", fieldCls: "fieldinput", value: "6,200,000.00" },
                    { xtype: "textareafield", fieldLabel: "Catatan:", name: "catatan", fieldCls: "fieldinput", value: "Sakit" },
                    { xtype: "textfield", fieldLabel: "No. Invoice/Kwt:", name: "no_invoice", fieldCls: "fieldinput", value: "INV/ADADD/222", afterLabelTextTpl: '<span style="color:red"> *</span>' },
                  ],
                },

                // fieldset File Lampiran
                {
                  xtype: "fieldset",
                  title: "File Lampiran",
                  layout: { type: "vbox", pack: "start", align: "stretch" },
                  flex: 1,
                  items: [
                    // grid file lampiran
                    {
                      xtype: "grid",
                      emptyText: "Belum ada Lampiran",
                      autoScroll: true,
                      margin: "0 0 10 0",
                      flex: 1,
                      store: {
                        data: [],
                      },
                      columns: {
                        defaults: {
                          sortable: true,
                          filter: { xtype: "textfield" },
                        },
                        items: [
                          { xtype: "rownumberer", width: 40, filter: false },
                          { header: "File", dataIndex: "file", width: 180 },
                        ],
                      },
                      items: [],

                      // dockedItem File Lampiran
                      dockedItems: [
                        {
                          xtype: "toolbar",
                          height: 30,
                          dock: "top",
                          style: {
                            background: "#FBEF76 !important",
                          },
                          items: [
                            { xtype: "tbspacer", width: 40 },
                            { xtype: "button", text: "Lampiran", pid: "btlampiran", icon: vconfig.getstyle + "icon/paper%20clip.ico", tooltip: "Pilih Lampiran", style: "background-color:#FFA500;" },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },

            // fieldset Jenis Medikal
            {
              xtype: "fieldset",
              title: "Jenis Medikal",
              layout: { type: "vbox", pack: "start", align: "stretch" },
              margin: "0 5 5 5",
              flex: 1,
              minHeight: 390,
              items: [
                // grid Jenis Medikal
                {
                  xtype: "grid",
                  emptyText: "Tidak ada jenis medikal",
                  autoScroll: true,
                  margin: "0 0 10 0",
                  flex: 1,
                  store: {
                    data: [
                      { fasilitas_medikal: "RAWAT INAP", plafon: "165,000.00", biaya: "160,000.00", jumlah_lama: "7", jenis_lama: "Hari", potongan: "0.00" },
                      { fasilitas_medikal: "Tagihan Obat, Perawatan", plafon: "Sesuai Kwintansi", biaya: "5,000,000.00", jumlah_lama: "", jenis_lama: "", potongan: "1,500,000.00" },
                    ],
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
                            icon: vconfig.getstyle + "icon/delete.ico",
                            tooltip: "Delete Fasilitas Medikal",
                          },
                        ],
                      },
                      {
                        xtype: "actioncolumn",
                        width: 40,
                        align: "center",
                        menuDisabled: true,
                        sortable: false,
                        filter: false,
                        items: [
                          {
                            icon: vconfig.getstyle + "icon/calendar.ico",
                            tooltip: "Jadwal Fasilitas Medikal",
                          },
                        ],
                      },
                      { header: "Fasilitas Medikal", dataIndex: "fasilitas_medikal", width: 140 },
                      { header: "Plafon", dataIndex: "plafon", width: 100, align: "right" },
                      { header: "Biaya", dataIndex: "biaya", width: 80, align: "right" },
                      { header: "", dataIndex: "jumlah_lama", width: 40, align: "right" },
                      { header: "", dataIndex: "jenis_lama", width: 40, align: "right" },
                      { header: "Potongan", dataIndex: "potongan", width: 100, align: "right" },
                    ],
                  },
                  items: [],

                  // dockedItem Jenis Medikal
                  dockedItems: [
                    {
                      xtype: "toolbar",
                      dock: "top",
                      style: {
                        background: "#FBEF76 !important",
                      },
                      items: [
                        //
                        { xtype: "tbspacer", width: 5 },
                        { xtype: "button", text: "Pilih fasilitas Medikal", pid: "btfasmed", icon: vconfig.getstyle + "icon/calendar.ico", tooltip: "Pilih Fasilitas Medikal" },
                        // { xtype: "displayfield", fieldLabel: "Pilih fasilitas Medikal", value: "", labelWidth: 200 },
                        "->",
                        { xtype: "tbtext", style: "font-weight:bold;", text: "Total Biaya: 6,120,000.00" },
                        { xtype: "tbspacer", width: 10 },
                        { xtype: "tbtext", style: "font-weight:bold;", text: "Total Potongan: 1,500,000.00" },
                        { xtype: "tbspacer", width: 5 },
                      ],
                    },
                  ],
                },
              ],
            },
          ],

          // button dockedItem
          dockedItems: [
            {
              xtype: "toolbar",
              dock: "top",
              style: {
                background: "#FBEF76 !important",
              },
              items: [
                //
                { xtype: "tbspacer", width: 5 },
                "-",
                { xtype: "button", text: "Save", pid: "btsave", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save Data" },
                { xtype: "button", text: "Delete", pid: "btdelete", icon: vconfig.getstyle + "icon/delete.ico", tooltip: "Delete Data" },
                "-",
                { xtype: "button", text: "Verify Document", pid: "btverifydoc", icon: vconfig.getstyle + "icon/check.png", tooltip: "Verify Document" },
                "-",
              ],
            },
          ],
        },
      ],
    },
  ],

  listeners: {
    afterlayout: function (cmp) {
      try {
        //
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
