Ext.define("TDK.MODREQUEST.rpt_tes.rpt_tes", {
  extend: "Ext.form.Panel",
  alias: "widget.rpt_tes",
  reference: "rpt_tes",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.rpt_tes.FRMrpt_tes",
    "TDK.MODREQUEST.rpt_tes.GRIDrpt_tes",
    "TDK.MODREQUEST.rpt_tes.Crpt_tes",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Crpt_tes",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_rpt_tes",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDrpt_tes" },
      ],
    });

    this.callParent(arguments);
  },
});
