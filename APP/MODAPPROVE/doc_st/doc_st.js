Ext.define("TDK.MODAPPROVE.doc_st.doc_st", {
  extend: "Ext.form.Panel",
  alias: "widget.doc_st",
  reference: "doc_st",
  config: {},
  requires: [
    //
    "TDK.MODAPPROVE.doc_st.FRMdoc_st",
    "TDK.MODAPPROVE.doc_st.GRIDdoc_st",
    "TDK.MODAPPROVE.doc_st.Cdoc_st",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdoc_st",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_doc_st",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDdoc_st" },
        // { xtype: "FRMdoc_st" },
      ],
    });

    this.callParent(arguments);
  },
});
