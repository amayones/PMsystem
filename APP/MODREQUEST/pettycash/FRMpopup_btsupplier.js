var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.pettycash.FRMpopup_btsupplier", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpopup_btsupplier",
  reference: "FRMpopup_btsupplier",
  title: "Select Vendor/Supplier",
  modal: true,
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.7,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  items: [
    {
      xtype: "grid",
      pid: "GRIDpopup_btsupplier",
      emptyText: "No Matching Records",
      autoScroll: true,
      flex: 1,
      plugins: ["filterfield"],
      viewConfig: {
        enableTextSelection: true,
      },
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 15,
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
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
      },
      columns: {
        defaults: {
          sortable: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { header: "KODE", dataIndex: "SUPCODE", width: 100 },
          { header: "NAME", dataIndex: "SUPNAME", width: 300 },
          { header: "ALAMAT", dataIndex: "SUPADDRESS", flex: 1 },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Total Data {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],
});
