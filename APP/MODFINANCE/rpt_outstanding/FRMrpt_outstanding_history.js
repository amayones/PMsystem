var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.rpt_outstanding.FRMrpt_outstanding_history", {
  extend: "Ext.window.Window",
  alias: "widget.FRMrpt_outstanding_history",
  reference: "FRMrpt_outstanding_history",
  modal: true,
  title: "Document History",
  modal: true,
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.7,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  items: [
    {
      xtype: "grid",
      pid: "GRIDpopup_history",
      emptyText: "No Matching Records",
      flex: 1,
      plugins: ["filterfield"],
      viewConfig: {
        enableTextSelection: true,
      },
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 15,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "rpt_pr/rpt_prs",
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
          { header: "PR NUMBER", dataIndex: "PRNUMBER", width: 100 },
          { header: "REMARK", dataIndex: "REMARK", width: 300 },
          { header: "CATEGORY", dataIndex: "CATEGORY", flex: 1 },
          { header: "SYSCREATEUSER", dataIndex: "SYSCREATEUSER", flex: 1 },
          { header: "SYSCREATEDATE", dataIndex: "SYSCREATEDATE", flex: 1 },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
      listeners: {
        //
      },
    },
  ],
});
