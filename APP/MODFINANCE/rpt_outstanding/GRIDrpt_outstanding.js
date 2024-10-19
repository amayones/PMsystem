Ext.define("TDK.MODFINANCE.rpt_outstanding.GRIDrpt_outstanding", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDrpt_outstanding",
    reference: "GRIDrpt_outstanding",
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
        pid: "GRIDrpt_outstanding",
        emptyText: "No Matching Records",
        plugins: ["filterfield"],
        autoScroll: true,
        flex: 1,
        store: {
          autoLoad: true,
          remoteSort: true,
          remoteFilter: true,
          pageSize: 0,
          proxy: {
            type: "ajax",
            disableCaching: false,
            noCache: false,
            headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
            actionMethods: { read: "POST" },
            url: vconfig.service_api + "rpt_outstanding/rpt_outstandings",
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
        columns: [
          { xtype: "rownumberer", width: 40 },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: "GRIDrpt_outstanding_itemclick",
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
            items: [
              {
                icon: vconfig.getstyle + "icon/paperclip.ico",
                handler: "GRIDrpt_outstanding_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "PR NO", dataIndex: "PRNUMBER", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "PR DATE", dataIndex: "PRDATE", sortable: true, width: 70, filter: { xtype: "textfield" } },
          { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },
          { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 50, filter: { xtype: "textfield" } },
          { header: "AMOUNT", dataIndex: "PRAMOUNT", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "STATUS", dataIndex: "PRSTATUS", sortable: true, width: 65, filter: { xtype: "textfield" } },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 180, filter: { xtype: "textfield" } },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", sortable: true, width: 250, filter: { xtype: "textfield" } },
          { header: "PAID STATUS", dataIndex: "PAID_STATUS", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "PAID DATE", dataIndex: "PAID_DATE", sortable: true, width: 150, filter: { xtype: "textfield" } },
          { header: "CREATED BY", dataIndex: "SYSCREATEUSER", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "CREATED DATE", dataIndex: "SYSCREATEDATE", sortable: true, width: 150, filter: { xtype: "textfield" } },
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
          {xtype: "tbspacer", width: 5},
          {xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
          "->",
          {
            xtype: "button_download",
            pid: "btdownload",
            nvdata: {
              modelpath: "rpt_outstanding/rpt_outstanding",
              method: "download_file",
              title: "Download Report Outstanding",
              grid_pid: "GRIDrpt_outstanding",
            },
          },
        ],
        // other options....
      },
    ],
  });
  