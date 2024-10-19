Ext.define("TDK.MODREQUEST.rptpr.rptpr", {
  extend: "Ext.form.Panel",
  alias: "widget.rptpr",
  reference: "rptpr",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.rptpr.FRMrptpr",
    "TDK.MODREQUEST.rptpr.GRIDrptpr",
    "TDK.MODREQUEST.rptpr.Crptpr",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Crptpr",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_rptpr",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "FRMrptpr" },
        { xtype: "GRIDrptpr" },
      ],
    });

    this.callParent(arguments);
  },
});
