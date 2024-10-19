Ext.define("TDK.MODFINANCE.rpt_receipt.rpt_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.rpt_receipt",
    reference: "rpt_receipt",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.rpt_receipt.FRMrpt_receipt",
      "TDK.MODFINANCE.rpt_receipt.GRIDrpt_receipt",
      "TDK.MODFINANCE.rpt_receipt.Crpt_receipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crpt_receipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rpt_receipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "FRMrpt_receipt" },
          { xtype: "GRIDrpt_receipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  