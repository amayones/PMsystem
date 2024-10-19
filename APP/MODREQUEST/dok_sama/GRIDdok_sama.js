Ext.define("TDK.MODREQUEST.dok_sama.GRIDdok_sama", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDdok_sama",
  reference: "GRIDdok_sama",
  frame: false,
  border: true,
  autoScroll: true,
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
      pid: "GRIDdok_sama",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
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
          url: vconfig.service_api + "dok_sama/dok_samas",
          extraParams: {
            module: "read_datastokis",
          },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
      },
      columns: [
        { xtype: "rownumberer", width: 40 },
        { header: "SETTLEMENT DATE", dataIndex: "SETTLEMENTDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "SETTLEMENT NO", dataIndex: "SETTLEMENTNUMBER", sortable: true, width: 150, filter: { xtype: "textfield" } },
        { header: "PR DATE", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "PR NO", dataIndex: "PRNUMBER", sortable: true, width: 150, filter: { xtype: "textfield" } },
        { header: "SUP", dataIndex: "SUPPCODE", sortable: true, width: 65, filter: { xtype: "textfield" } },
        { header: "NAME", dataIndex: "SUPPNAME", sortable: true, width: 200, filter: { xtype: "textfield" } },

        { header: "ITEM", dataIndex: "ITEM", sortable: true, width: 200, filter: { xtype: "textfield" } },
        { header: "CURR", dataIndex: "CURRENCY", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "AMOUNT", dataIndex: "PRAMOUNT", sortable: true, width: 150, filter: { xtype: "textfield" } },
        { header: "STATUS", dataIndex: "PRSTATUS", sortable: true, width: 200, filter: { xtype: "textfield" } },
      ],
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
        { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
        "-",
        { xtype: "button", text: "New Input", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input Baru" },
      ],
      // other options....
    },
  ],
});
