Ext.define("TDK.APPROVAL.approval", {
  extend: "Ext.form.Panel",
  alias: "widget.approval",
  reference: "approval",
  config: {},
  requires: [
    //
    "TDK.APPROVAL.GRIDapproval",
    "TDK.APPROVAL.FRMapproval",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_approval",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "FRMapproval" },
      ],
    });

    this.callParent(arguments);
  },
});
