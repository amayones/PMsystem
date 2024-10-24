Ext.define("TDK.MODREQUEST.settlement.GRIDsettlement", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDsettlement",
  reference: "GRIDsettlement",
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
      pid: "GRIDsettlement",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      viewConfig: {
        enableTextSelection: true,
      },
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
          url: vconfig.service_api + "settlement/settlements",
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
      columns: {
        defaults: {
          sortable: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { xtype: "rownumberer", width: 40, filter: false },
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
                handler: "GRIDsettlement_itemclick",
                tooltip: "Document Details",
              },
            ],
          },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/paperclip.ico",
                handler: "GRIDsettlement_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN",filter: false, width: 250 },
          { header: "INFORMATION", dataIndex: "SETLE_STATUS", width: 90 },
          { header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "SETTLE NO", dataIndex: "SETLE_NUMBER", width: 95 },
          { header: "SETTLE DATE", dataIndex: "SETLE_DATE", width: 80 },
          { header: "REMARK", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "PR", dataIndex: "AMOUNT_PR", align: "right", renderer: "formatamount", width: 90 },
          { header: "SETLE", dataIndex: "AMOUNT_SETLE", align: "right", renderer: "formatamount", width: 90 },
          { header: "DIFF", dataIndex: "AMOUNT_DIFF", align: "right", renderer: "formatamount", width: 90 },
          { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", width: 90 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 95 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 190 },
          { header: "CREATE BY", dataIndex: "SYSCREATEUSER", width: 95 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", width: 180 },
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
        { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
        "-",
        { xtype: "button", text: "Input Settlement", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input Settlement" },
      ],
      // other options....
    },
  ],
});
