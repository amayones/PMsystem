Ext.define("TDK.MODREQUEST.rpt_tes.GRIDrpt_tes", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDrpt_tes",
  reference: "GRIDrpt_tes",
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
      pid: "GRIDrpt_tes",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 10,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "rpt_tes/rpt_tes",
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
                handler: "GRIDrpt_tes_itemclick",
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
                handler: "GRIDrpt_tes_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "NOMOR PR", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "KETERANGAN", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "AMOUNT", dataIndex: "PRAMOUNT", align: "right", renderer: "formatamount", width: 90 },
          { header: "STATUS DOCUMENT", dataIndex: "PRSTATUS", width: 90 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 180 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100, hidden: true },
          // { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", flex: 1 },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
          { header: "PAID STATUS", dataIndex: "PAID_STATUS", width: 95 },
          { header: "PAID DATE", dataIndex: "PAID_DATE", width: 150 },
          { header: "CREATE BY", dataIndex: "SYSCREATEUSER", width: 95 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", width: 150 },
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
        "->",
        {
          xtype: "button_download",
          pid: "btdownload",
          nvdata: {
            modelpath: "rpt_tes/rpt_tes",
            method: "download_file",
            title: "Download Report By Tes",
            grid_pid: "GRIDrpt_tes",
          },
        },
      ],
      // other options....
    },
  ],
});
