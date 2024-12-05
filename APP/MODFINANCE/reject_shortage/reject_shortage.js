Ext.define("TDK.MODFINANCE.reject_shortage.reject_shortage", {
  extend: "Ext.form.Panel",
  alias: "widget.reject_shortage",
  reference: "reject_shortage",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.reject_shortage.GRIDreject_shortage",
    "TDK.MODFINANCE.reject_shortage.Creject_shortage",
    "TDK.MODFINANCE.reject_shortage.FRMreject_shortage",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Creject_shortage",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_reject_shortage",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDreject_shortage" },
      ],
    });

    this.callParent(arguments);
  },
});
