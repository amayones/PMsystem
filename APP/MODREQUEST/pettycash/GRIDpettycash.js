Ext.define("TDK.MODREQUEST.pettycash.GRIDpettycash", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDpettycash",
  reference: "GRIDpettycash",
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
      pid: "GRIDpettycash",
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
          url: vconfig.service_api + "pettycash/pettycashs",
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
                handler: "GRIDpettycash_itemclick",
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
                handler: "GRIDpettycash_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250, filter: false },
          { header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "REMARK", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "AMOUNT", dataIndex: "PRAMOUNT", align: "right", renderer: "formatamount", width: 90 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 180 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100 },
          { header: "CREATE BY", dataIndex: "SYSCREATEUSER", width: 95 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", width: 150 },
        ],
      },
      // columns: {
      //   items: [
      //     { xtype: "rownumberer", width: 40 },
      //     {
      //       xtype: "actioncolumn",
      //       width: 35,
      //       align: "center",
      //       menuDisabled: true,
      //       sortable: false,
      //       items: [
      //         {
      //           icon: vconfig.getstyle + "icon/grid.png",
      //           handler: "GRIDpettycash_itemclick",
      //           tooltip: "Document Details",
      //         },
      //       ],
      //     },
      //     {
      //       xtype: "actioncolumn",
      //       width: 35,
      //       align: "center",
      //       menuDisabled: true,
      //       sortable: false,
      //       items: [
      //         {
      //           icon: vconfig.getstyle + "icon/paperclip.ico",
      //           handler: "GRIDpettycash_historyclick",
      //           tooltip: "Document History",
      //         },
      //       ],
      //     },
      //     { header: "STATUS", dataIndex: "PRSTATUS", sortable: true, width: 65, filter: { xtype: "textfield" } },
      //     { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", sortable: true, width: 250, filter: { xtype: "textfield" } },
      //     { header: "PR NO", dataIndex: "PRNUMBER", sortable: true, width: 90, filter: { xtype: "textfield" } },
      //     { header: "PR DATE", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
      //     { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },
      //     { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 50, filter: { xtype: "textfield" } },
      //     { header: "AMOUNT", dataIndex: "PRAMOUNT", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
      //     { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 180, filter: { xtype: "textfield" } },
      //     { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
      //     { header: "CREATE BY", dataIndex: "SYSCREATEUSER", sortable: true, width: 95, filter: { xtype: "textfield" } },
      //     { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", sortable: true, width: 150, filter: { xtype: "textfield" } },
      //   ],
      // },
      // bbar: {
      //   xtype: "pagingtoolbar",
      //   displayInfo: true,
      //   displayMsg: "Displaying topics {0} - {1} of {2}",
      //   emptyMsg: "No topics to display",
      // },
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
        { xtype: "button", text: "Input PR", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input PR" },
      ],
      // other options....
    },
  ],
});
