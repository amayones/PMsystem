Ext.define("TDK.MODAPPROVE.doc_shortage.doc_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.doc_shortage",
    reference: "doc_shortage",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.doc_shortage.FRMdoc_shortage",
      "TDK.MODAPPROVE.doc_shortage.GRIDdoc_shortage",
      "TDK.MODAPPROVE.doc_shortage.Cdoc_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cdoc_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_doc_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDdoc_shortage" },
          { xtype: "FRMdoc_shortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  