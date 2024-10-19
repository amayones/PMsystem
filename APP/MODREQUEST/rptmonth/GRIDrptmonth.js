Ext.define("TDK.MODREQUEST.rptmonth.GRIDrptmonth", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDrptmonth",
  reference: "GRIDrptmonth",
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
      pid: "GRIDrptmonth",
      emptyText: "No Matching Records",
      plugins: ["filterfield", "gridexporter"],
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
          url: vconfig.service_api + "rptmonth/rptmonths",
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

        { header: "MONTH", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "PAYMENT REQUEST", dataIndex: "AMOUNT_PR", sortable: true, align: "right", renderer: "formatamount", width: 150, filter: { xtype: "textfield" } },
        { header: "ADV. SETTLEMENT", dataIndex: "AMOUNT_SETLE", sortable: true, align: "right", renderer: "formatamount", width: 150, filter: { xtype: "textfield" } },
        { header: "DIFFERENCE", dataIndex: "AMOUNT_DIFF", sortable: true, align: "right", renderer: "formatamount", width: 150, filter: { xtype: "textfield" } },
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
          tooltip: "Refresh",
          handler: function (cmp) {
            try {
              //
              var FRM = cmp.up().up();
              var GRID = FRM.query("grid[pid=GRIDrptmonth]")[0];
              var cfg = Ext.merge({
                fileName: "Report By Month.xlsx",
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
