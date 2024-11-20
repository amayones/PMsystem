Ext.define("TDK.MODFINANCE.mvendor.GRIDmvendor", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDmvendor",
  reference: "GRIDmvendor",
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
      pid: "GRIDmvendor",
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
          url: vconfig.service_api + "mvendor/mvendors",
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
      viewConfig: {
        enableTextSelection: true,
      },
      columns: {
        defaults: {
          sortable: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          {
            xtype: "actioncolumn",
            width: 35,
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
          { header: "CODE", dataIndex: "SUPCODE", width: 100 },
          { header: "SHORTNAME", dataIndex: "SUPSNAME", width: 150 },
          { header: "SUPPLIER", dataIndex: "SUPNAME", width: 400 },
          { header: "ADDRESS", dataIndex: "SUPADDRESS", width: 300 },
          { header: "PHONE 1", dataIndex: "SUPPHONE1", width: 100 },
          { header: "PHONE 2", dataIndex: "SUPPHONE2", width: 100 },
          { header: "CITY", dataIndex: "SUPCITY", width: 100 },
          { header: "COUNTRY", dataIndex: "SUPCOUNTRY", width: 100 },
          { header: "CODE AREA", dataIndex: "SUPCODEAREA", width: 100 },
          { header: "POST CODE", dataIndex: "SUPPOSTCODE", width: 100 },
          { header: "NPWP", dataIndex: "SUPNPWP", width: 160 },
          { header: "CONTACT", dataIndex: "SUPCONTACT", width: 200 },
          { header: "EMAIL", dataIndex: "SUPEMAIL", width: 200 },
          { header: "CREATE USER", dataIndex: "SYSCREATEUSER", width: 100 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", width: 200 },
          { header: "UPDATE USER", dataIndex: "SYSUPDATEUSER", width: 100 },
          { header: "UPDATE DATE", dataIndex: "SYSUPDATEDATE", width: 200 },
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
            modelpath: "mvendor/mvendor",
            method: "download_file",
            title: "Download Vendor/Supplier",
            grid_pid: "GRIDmvendor",
          },
        },
      ],
      // other options....
    },
  ],
});
