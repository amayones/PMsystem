Ext.define("TDK.MODREQUEST.dok_sama.dok_sama", {
  extend: "Ext.form.Panel",
  alias: "widget.dok_sama",
  reference: "dok_sama",
  config: {},
  requires: ["TDK.MODREQUEST.dok_sama.GRIDdok_sama", "TDK.MODREQUEST.dok_sama.Cdok_sama"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdok_sama",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_dok_sama",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDdok_sama" }],
    });

    this.callParent(arguments);
  },
});
