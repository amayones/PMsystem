Ext.define("TDK.MODFINANCE.mcostcenter.mcostcenter", {
  extend: "Ext.form.Panel",
  alias: "widget.mcostcenter",
  reference: "mcostcenter",
  config: {},
  requires: ["TDK.MODFINANCE.mcostcenter.GRIDmcostcenter", "TDK.MODFINANCE.mcostcenter.Cmcostcenter", "TDK.MODFINANCE.mcostcenter.FRMmcostcenter"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cmcostcenter",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_mcostcenter",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDmcostcenter" }, { xtype: "FRMmcostcenter" }],
    });

    this.callParent(arguments);
  },
});
