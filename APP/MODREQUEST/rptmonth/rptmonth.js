Ext.define("TDK.MODREQUEST.rptmonth.rptmonth", {
  extend: "Ext.form.Panel",
  alias: "widget.rptmonth",
  reference: "rptmonth",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.rptmonth.GRIDrptmonth",
    "TDK.MODREQUEST.rptmonth.Crptmonth",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Crptmonth",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_rptmonth",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDrptmonth" },
      ],
    });

    this.callParent(arguments);
  },
});
