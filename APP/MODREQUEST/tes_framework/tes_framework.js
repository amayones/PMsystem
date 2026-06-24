Ext.define("TDK.MODREQUEST.tes_framework.tes_framework", {
  extend: "Ext.form.Panel",
  alias: "widget.tes_framework",
  reference: "tes_framework",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.tes_framework.GRIDtes_framework",
    // "TDK.MODREQUEST.tes_framework.Ctes_framework",
    "TDK.MODREQUEST.tes_framework.FRMtes_framework",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  // controller: "Ctes_framework",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_tes_framework",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDtes_framework" },
      ],
    });

    this.callParent(arguments);
  },
});
