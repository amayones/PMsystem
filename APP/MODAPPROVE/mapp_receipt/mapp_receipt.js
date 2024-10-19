Ext.define("TDK.MODAPPROVE.mapp_receipt.mapp_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.mapp_receipt",
    reference: "mapp_receipt",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.mapp_receipt.GRIDmapp_receipt",
      "TDK.MODAPPROVE.mapp_receipt.Cmapp_receipt",
      "TDK.MODAPPROVE.mapp_receipt.FRMmapp_receipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cmapp_receipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_mapp_receipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDmapp_receipt" },
          { xtype: "FRMmapp_receipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  