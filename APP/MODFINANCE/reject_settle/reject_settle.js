Ext.define("TDK.MODFINANCE.reject_settle.reject_settle", {
  extend: "Ext.form.Panel",
  alias: "widget.reject_settle",
  reference: "reject_settle",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.reject_settle.GRIDreject_settle",
    "TDK.MODFINANCE.reject_settle.Creject_settle",
    "TDK.MODFINANCE.reject_settle.FRMreject_settle",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Creject_settle",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_reject_settle",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDreject_settle" },
      ],
    });

    this.callParent(arguments);
  },
});
