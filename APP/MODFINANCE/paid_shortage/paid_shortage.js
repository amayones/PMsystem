Ext.define("TDK.MODFINANCE.paid_shortage.paid_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.paid_shortage",
    reference: "paid_shortage",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.paid_shortage.GRIDpaid_shortage",
      "TDK.MODFINANCE.paid_shortage.Cpaid_shortage",
      "TDK.MODFINANCE.paid_shortage.FRMpaid_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cpaid_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_paid_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDpaid_shortage" },
          { xtype: "FRMpaid_shortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  