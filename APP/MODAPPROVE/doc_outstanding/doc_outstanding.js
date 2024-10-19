Ext.define("TDK.MODAPPROVE.doc_outstanding.doc_outstanding", {
    extend: "Ext.form.Panel",
    alias: "widget.doc_outstanding",
    reference: "doc_outstanding",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.doc_outstanding.FRMdoc_outstanding",
      "TDK.MODAPPROVE.doc_outstanding.GRIDdoc_outstanding",
      "TDK.MODAPPROVE.doc_outstanding.Cdoc_outstanding",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cdoc_outstanding",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_doc_outstanding",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDdoc_outstanding" },
          { xtype: "FRMdoc_outstanding" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  