Ext.define("TDK.MODFINANCE.budget_realization.GRIDbudget_realization", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbudget_realization",
  reference: "GRIDbudget_realization",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDbudget_realization",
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
          url: vconfig.service_api + "budget_realization/budget_realization",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "PROJECT CODE", dataIndex: "KODE_PROJECT", width: 130 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 220 },
          { header: "START DATE", dataIndex: "START_DATE", width: 110, renderer: "formatDate" },
          { header: "END DATE", dataIndex: "END_DATE", width: 110, renderer: "formatDate" },
          { header: "TOTAL BUDGET", dataIndex: "TOTAL_BUDGET", width: 150, align: "right", renderer: "formatNumber" },
          { header: "TOTAL INVOICE", dataIndex: "TOTAL_INVOICE", width: 150, align: "right", renderer: "formatNumber" },
          { header: "TOTAL PAYMENT", dataIndex: "TOTAL_PAYMENT", width: 150, align: "right", renderer: "formatNumber" },
          { header: "OUTSTANDING", dataIndex: "OUTSTANDING", width: 150, align: "right", renderer: "formatNumber" },
          { header: "BUDGET REMAINING", dataIndex: "BUDGET_REMAINING", width: 150, align: "right", renderer: "formatNumber" },
          { header: "REALIZATION (%)", dataIndex: "REALIZATION_PCT", width: 130, align: "center", renderer: "formatPct" },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
      listeners: {
        itemclick: function (xgrid, rec) {
          try {
            var GRIDbudget_realization = xgrid.up("GRIDbudget_realization");
            GRIDbudget_realization.load_detail(rec.get("PROJECTID"), rec.get("NAMA_PROJECT"));
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
    },

    {
      xtype: "panel",
      pid: "panel_detail_realization",
      title: "Budget Detail per Type",
      flex: 1,
      layout: { type: "vbox", align: "stretch" },
      margin: "5 0 0 0",
      items: [
        {
          xtype: "grid",
          pid: "GRIDbudget_realization_detail",
          flex: 1,
          emptyText: "Klik baris project di atas untuk melihat detail",
          store: {
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "budget_realization/budget_realization",
              extraParams: { method: "read_detail" },
              reader: { type: "json", rootProperty: "Rows" },
            },
          },
          columns: {
            items: [
              { xtype: "rownumberer", width: 40 },
              { header: "BUDGET TYPE", dataIndex: "BUDGET_TYPE", flex: 1 },
              { header: "BUDGET AMOUNT", dataIndex: "BUDGET_AMOUNT", flex: 1, align: "right" },
              { header: "INVOICE AMOUNT", dataIndex: "INVOICE_AMOUNT", flex: 1, align: "right" },
              { header: "PAYMENT AMOUNT", dataIndex: "PAYMENT_AMOUNT", flex: 1, align: "right" },
              { header: "REMAINING", dataIndex: "REMAINING", flex: 1, align: "right" },
              { header: "REALIZATION (%)", dataIndex: "REALIZATION_PCT", flex: 1, align: "center", renderer: "formatPct" },
            ],
          },
        },
      ],
    },
  ],

  load_detail: function (PROJECTID, NAMA_PROJECT) {
    try {
      var me = this;
      var panelDetail = me.query("panel[pid=panel_detail_realization]")[0];
      var gridDetail = me.query("grid[pid=GRIDbudget_realization_detail]")[0];

      panelDetail.setTitle("Budget Detail — " + NAMA_PROJECT);
      gridDetail.getStore().getProxy().setExtraParam("PROJECTID", PROJECTID);
      gridDetail.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
