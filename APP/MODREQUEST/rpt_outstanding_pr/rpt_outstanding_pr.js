Ext.define("TDK.MODREQUEST.rpt_outstanding_pr.rpt_outstanding_pr", {
  extend: "Ext.form.Panel",
  alias: "widget.rpt_outstanding_pr",
  reference: "rpt_outstanding_pr",
  config: {},
  requires: [
    //
    "TDK.MODREQUEST.rpt_outstanding_pr.FRMrpt_outstanding_pr",
    "TDK.MODREQUEST.rpt_outstanding_pr.GRIDrpt_outstanding_pr",
    "TDK.MODREQUEST.rpt_outstanding_pr.Crpt_outstanding_pr",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Crpt_outstanding_pr",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_rpt_outstanding_pr",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDrpt_outstanding_pr" },
        // { xtype: "FRMrpt_outstanding_pr" },
      ],
    });

    this.callParent(arguments);
  },
});
