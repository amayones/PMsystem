Ext.define("TDK.MODAPPROVE.doc_receipt.doc_receipt", {
    extend: "Ext.form.Panel",
    alias: "widget.doc_receipt",
    reference: "doc_receipt",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.doc_receipt.GRIDdoc_receipt",
      "TDK.MODAPPROVE.doc_receipt.Cdoc_receipt",
      "TDK.MODAPPROVE.doc_receipt.FRMdoc_receipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cdoc_receipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_doc_receipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDdoc_receipt" },
          { xtype: "FRMdoc_receipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  