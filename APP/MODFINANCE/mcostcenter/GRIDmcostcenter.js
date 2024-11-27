Ext.define("TDK.MODFINANCE.mcostcenter.GRIDmcostcenter", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDmcostcenter",
  reference: "GRIDmcostcenter",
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
      pid: "GRIDmcostcenter",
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
          url: vconfig.service_api + "mcostcenter/mcostcenters",
          extraParams: {
            method: "read_data",
          },
          reader: {
            type: "json",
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
          width: 200,
          filter: { xtype: "textfield" },
        },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          {
            xtype: "actioncolumn",
            width: 35,
            filter: false,
            align: "center",
            menuDisabled: true,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: "btdetail_rows_click",
                tooltip: "Edit Data",
              },
            ],
          },
          { header: "CODE", dataIndex: "CTCODE", width: 100 },
          { header: "COST CENTER", dataIndex: "CTNAME", flex: 1 },
          { header: "CREATE USER", dataIndex: "SYSCREATEUSER", width: 100 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE" },
          { header: "UPDATE USER", dataIndex: "SYSUPDATEUSER", width: 100 },
          { header: "UPDATE DATE", dataIndex: "SYSUPDATEDATE" },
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
        { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
        "-",
        { xtype: "button", text: "New Input", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input" },
        "->",
        {
          xtype: "button_download",
          pid: "btdownload",
          nvdata: {
            modelpath: "mcostcenter/mcostcenter",
            method: "download_file",
            title: "Download Cost Center",
            grid_pid: "GRIDmcostcenter",
          },
        },
      ],
      // other options....
    },
  ],
});
