Ext.define("TDK.MODFINANCE.mdepartment.mdepartment", {
  extend: "Ext.form.Panel",
  alias: "widget.mdepartment",
  reference: "mdepartment",
  config: {},
  requires: ["TDK.MODFINANCE.mdepartment.GRIDmdepartment", "TDK.MODFINANCE.mdepartment.Cmdepartment", "TDK.MODFINANCE.mdepartment.FRMmdepartment"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cmdepartment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_mdepartment",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDmdepartment" }, { xtype: "FRMmdepartment" }],
    });

    this.callParent(arguments);
  },
});
