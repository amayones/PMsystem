Ext.define("TDK.MODREQUEST.dok_lebih.dok_lebih", {
  extend: "Ext.form.Panel",
  alias: "widget.dok_lebih",
  reference: "dok_lebih",
  config: {},
  requires: [
  "TDK.MODREQUEST.dok_lebih.GRIDdok_lebih",
  "TDK.MODREQUEST.dok_lebih.Cdok_lebih",
  "TDK.MODREQUEST.dok_lebih.FRMdok_lebih"
],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdok_lebih",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_dok_lebih",
      layout: "card",
      frame: false,
      border: false,
      items: [
      { xtype: "GRIDdok_lebih" },
      { xtype: "FRMdok_lebih" },
    ],
    });

    this.callParent(arguments);
  },
});
