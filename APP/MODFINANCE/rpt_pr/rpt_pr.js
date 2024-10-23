Ext.define("TDK.MODFINANCE.rpt_pr.rpt_pr", {
    extend: "Ext.form.Panel",
    alias: "widget.rpt_pr",
    reference: "rpt_pr",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.rpt_pr.FRMrpt_pr",
      "TDK.MODFINANCE.rpt_pr.FRMrpt_pr_history",
      "TDK.MODFINANCE.rpt_pr.GRIDrpt_pr",
      "TDK.MODFINANCE.rpt_pr.Crpt_pr",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crpt_pr",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rpt_pr",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          // { xtype: "FRMrpt_pr" },
          // { xtype: "FRMrpt_pr_history" },
          { xtype: "GRIDrpt_pr" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  