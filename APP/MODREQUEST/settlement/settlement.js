Ext.define("TDK.MODREQUEST.settlement.settlement", {
  extend: "Ext.form.Panel",
  alias: "widget.settlement",
  reference: "settlement",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.settlement.GRIDsettlement",
    "TDK.MODREQUEST.settlement.Csettlement",
    "TDK.MODREQUEST.settlement.FRMsettlement",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Csettlement",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_settlement",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDsettlement" },
        // { xtype: "FRMsettlement" },
      ],
    });

    this.callParent(arguments);
  },
});
