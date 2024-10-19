Ext.define("TDK.MODFINANCE.mglaccount.mglaccount", {
  extend: "Ext.form.Panel",
  alias: "widget.mglaccount",
  reference: "mglaccount",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.mglaccount.GRIDmglaccount",
    "TDK.MODFINANCE.mglaccount.Cmglaccount",
    "TDK.MODFINANCE.mglaccount.FRMmglaccount",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cmglaccount",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_mglaccount",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDmglaccount" }, { xtype: "FRMmglaccount" }],
    });

    this.callParent(arguments);
  },
});
