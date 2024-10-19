Ext.define("TDK.MODFINANCE.rpt_shortage.rpt_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.rpt_shortage",
    reference: "rpt_shortage",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.rpt_shortage.FRMrpt_shortage",
      "TDK.MODFINANCE.rpt_shortage.FRMrpt_shortage_history",
      "TDK.MODFINANCE.rpt_shortage.GRIDrpt_shortage",
      "TDK.MODFINANCE.rpt_shortage.Crpt_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crpt_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rpt_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDrpt_shortage" },
          { xtype: "FRMrpt_shortage" },
          { xtype: "FRMrpt_shortage_history" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  