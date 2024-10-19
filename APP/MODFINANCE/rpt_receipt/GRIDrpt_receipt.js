Ext.define("TDK.MODFINANCE.rpt_receipt.GRIDrpt_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDrpt_receipt",
    reference: "GRIDrpt_receipt",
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
        pid: "GRIDrpt_receipt",
        emptyText: "No Matching Records",
        plugins: ["filterfield", "gridexporter"],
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
            url: vconfig.service_api + "rpt_receipt/rpt_receipts",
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
                handler: "GRIDrpt_receipt_itemclick",
                tooltip: "Document Details",
              },
            ],
          },
          { header: "INFO", dataIndex: "SETLE_STATUS", sortable: true, width: 55, filter: { xtype: "textfield" } },
          { header: "PRNUMBER", dataIndex: "PRNUMBER", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "PR DATE", dataIndex: "PRDATE", sortable: true, width: 70, filter: { xtype: "textfield" } },
          { header: "SETTLE NUMBER", dataIndex: "SETLE_NUMBER", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "SETTLE DATE", dataIndex: "SETLE_DATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
          { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },
          { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 50, filter: { xtype: "textfield" } },
          { header: "PR", dataIndex: "AMOUNT_PR", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "SETLE", dataIndex: "AMOUNT_SETLE", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "DIFF", dataIndex: "AMOUNT_DIFF", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "STATUS", dataIndex: "PRSTATUS", sortable: true, width: 65, filter: { xtype: "textfield" } },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 190, filter: { xtype: "textfield" } },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", sortable: true, width: 200, filter: { xtype: "textfield" } },
          { header: "CREATED BY", dataIndex: "SYSCREATEUSER", sortable: true, width: 75, filter: { xtype: "textfield" } },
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
            xtype: "button",
            pid: "btdownload",
            text: "Download",
            icon: vconfig.getstyle + "icon/Excel.ico",
            tooltip: "Download",
            handler: function (cmp) {
              try {
                //
                var FRM = cmp.up().up();
                var GRID = FRM.query("grid[pid=GRIDrpt_receipt]")[0];
                var cfg = Ext.merge({
                  fileName: "Report By PR.xlsx",
                  includeGroups: false,
                  includeSummary: false,
                });
                var progressMsg = Ext.MessageBox.show({
                  msg: "Processing...",
                  progressText: "Process...",
                  width: 300,
                  wait: true,
                  animateTarget: FRM,
                });
                Ext.defer(function () {
                  GRID.saveDocumentAs(cfg);
                  progressMsg.hide();
                }, 2000);
              } catch (ex) {
                //
              }
            },
          },
        ],
        // other options....
      },
    ],
  });
  