Ext.define("TDK.MODAPPROVE.doc_pr.doc_pr", {
  extend: "Ext.form.Panel",
  alias: "widget.doc_pr",
  reference: "doc_pr",
  config: {},
  requires: [
    //
    "TDK.MODAPPROVE.doc_pr.FRMdoc_pr",
    "TDK.MODAPPROVE.doc_pr.GRIDdoc_pr",
    "TDK.MODAPPROVE.doc_pr.Cdoc_pr",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdoc_pr",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_doc_pr",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        // { xtype: "FRMdoc_pr" },
        { xtype: "GRIDdoc_pr" },
      ],
    });

    this.callParent(arguments);
  },
});
