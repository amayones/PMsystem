Ext.define("TDK.MODFINANCE.paid_pr.paid_pr", {
    extend: "Ext.form.Panel",
    alias: "widget.paid_pr",
    reference: "paid_pr",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.paid_pr.GRIDpaid_pr",
      "TDK.MODFINANCE.paid_pr.Cpaid_pr",
      "TDK.MODFINANCE.paid_pr.FRMpaid_pr",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cpaid_pr",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_paid_pr",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDpaid_pr" },
          { xtype: "FRMpaid_pr" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  