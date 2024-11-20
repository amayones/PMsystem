Ext.define("TDK.MODREQUEST.rptshortage.GRIDrptshortage", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDrptshortage",
  reference: "GRIDrptshortage",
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
      pid: "GRIDrptshortage",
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
          url: vconfig.service_api + "rptshortage/rptshortages",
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
                handler: "GRIDrptshortage_itemclick",
                tooltip: "Detail Dokumen",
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
                handler: "GRIDrptshortage_historyclick",
                tooltip: "Detail History",
              },
            ],
          },
          { header: "INFORMATION", dataIndex: "SETLE_STATUS", width: 90 },
          { header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "SETTLE NO", dataIndex: "SETLE_NUMBER", width: 95 },
          { header: "SETTLE DATE", dataIndex: "SETLE_DATE", width: 80 },
          { header: "SHORTAGE NO", dataIndex: "SHORTAGE_NUMBER", width: 95 },
          { header: "REMARK", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "PR", dataIndex: "AMOUNT_PR", align: "right", renderer: "formatamount", width: 90 },
          { header: "SETLE", dataIndex: "AMOUNT_SETLE", align: "right", renderer: "formatamount", width: 90 },
          { header: "DIFF", dataIndex: "AMOUNT_DIFF", align: "right", renderer: "formatamount", width: 90 },
          { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", width: 90 },
          { header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 95 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 190 },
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
            modelpath: "rptshortage/rptshortage",
            method: "download_file",
            title: "Download Report By Shortage Payment",
            grid_pid: "GRIDrptshortage",
          },
        },
      ],
      // other options....
    },
  ],
});
