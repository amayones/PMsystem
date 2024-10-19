Ext.define("TDK.MODFINANCE.rpt_outstanding.rpt_outstanding", {
    extend: "Ext.form.Panel",
    alias: "widget.rpt_outstanding",
    reference: "rpt_outstanding",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.rpt_outstanding.FRMrpt_outstanding",
      "TDK.MODFINANCE.rpt_outstanding.FRMrpt_outstanding_history",
      "TDK.MODFINANCE.rpt_outstanding.GRIDrpt_outstanding",
      "TDK.MODFINANCE.rpt_outstanding.Crpt_outstanding",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crpt_outstanding",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rpt_outstanding",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDrpt_outstanding" },
          { xtype: "FRMrpt_outstanding" },
          { xtype: "FRMrpt_outstanding_history" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  