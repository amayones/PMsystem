Ext.define("TDK.MODREQUEST.pettycash.pettycash", {
  extend: "Ext.form.Panel",
  alias: "widget.pettycash",
  reference: "pettycash",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.pettycash.GRIDpettycash",
    "TDK.MODREQUEST.pettycash.Cpettycash",
    "TDK.MODREQUEST.pettycash.FRMpettycash",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cpettycash",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_pettycash",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDpettycash" },
        // { xtype: "FRMpettycash" },
      ],
    });

    this.callParent(arguments);
  },
});
