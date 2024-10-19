Ext.define("TDK.MODREQUEST.approval_receipt.approval_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.approval_receipt",
    reference: "approval_receipt",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.approval_receipt.GRIDapproval_receipt",
      "TDK.MODREQUEST.approval_receipt.Capproval_receipt",
      "TDK.MODREQUEST.approval_receipt.FRMapproval_receipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Capproval_receipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_approval_receipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDapproval_receipt" },
          { xtype: "FRMapproval_receipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  