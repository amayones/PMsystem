Ext.define("TDK.MODFINANCE.rpt_settle.rpt_settle", {
  extend: "Ext.form.Panel",
  alias: "widget.rpt_settle",
  reference: "rpt_settle",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.rpt_settle.FRMrpt_settle",
    "TDK.MODFINANCE.rpt_settle.FRMrpt_settle_history",
    "TDK.MODFINANCE.rpt_settle.GRIDrpt_settle",
    "TDK.MODFINANCE.rpt_settle.Crpt_settle",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Crpt_settle",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_rpt_settle",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDrpt_settle" },
        { xtype: "FRMrpt_settle" },
        { xtype: "FRMrpt_settle_history" },
      ],
    });

    this.callParent(arguments);
  },
});
