Ext.define("TDK.MODFINANCE.mvendor.mvendor", {
  extend: "Ext.form.Panel",
  alias: "widget.mvendor",
  reference: "mvendor",
  config: {},
  requires: ["TDK.MODFINANCE.mvendor.GRIDmvendor", "TDK.MODFINANCE.mvendor.Cmvendor", "TDK.MODFINANCE.mvendor.FRMmvendor"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cmvendor",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_mvendor",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDmvendor" }, { xtype: "FRMmvendor" }],
    });

    this.callParent(arguments);
  },
});
