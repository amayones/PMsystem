Ext.define("TDK.MODFINANCE.reject_pr.reject_pr", {
  extend: "Ext.form.Panel",
  alias: "widget.reject_pr",
  reference: "reject_pr",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.reject_pr.GRIDreject_pr",
    "TDK.MODFINANCE.reject_pr.Creject_pr",
    "TDK.MODFINANCE.reject_pr.FRMreject_pr",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Creject_pr",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_reject_pr",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDreject_pr" },
      ],
    });

    this.callParent(arguments);
  },
});
