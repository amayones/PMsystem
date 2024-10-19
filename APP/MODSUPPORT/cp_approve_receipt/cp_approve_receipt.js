Ext.define("TDK.MODSUPPORT.cp_approve_receipt.cp_approve_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_approve_receipt",
    reference: "cp_approve_receipt",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_approve_receipt.GRIDcp_approve_receipt",
      "TDK.MODSUPPORT.cp_approve_receipt.Ccp_approve_receipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_approve_receipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_approve_receipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_approve_receipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  