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
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 20,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "supplier/suppliers",
          extraParams: {
            module: "read_data",
          },
          reader: {
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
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
          { header: "KODE", dataIndex: "SUPCODE", width: 100 },
          { header: "SHORT NAME", dataIndex: "SUPSNAME", width: 150 },
          { header: "NAMA", dataIndex: "SUPNAME", width: 250 },
          { header: "ALAMAT", dataIndex: "SUPADDRESS", width: 250 },
          { header: "NEGARA", dataIndex: "SUPCOUNTRY", width: 180 },
          { header: "KOTA", dataIndex: "SUPCITY", width: 120 },
          { header: "TELEPON", dataIndex: "SUPPHONE1", width: 150 },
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
