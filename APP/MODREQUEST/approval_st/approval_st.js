Ext.define("TDK.MODREQUEST.approval_st.approval_st", {
    extend: "Ext.form.Panel",
    alias: "widget.approval_st",
    reference: "approval_st",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.approval_st.GRIDapproval_st",
      "TDK.MODREQUEST.approval_st.Capproval_st",
      "TDK.MODREQUEST.approval_st.FRMapproval_st",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Capproval_st",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_approval_st",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDapproval_st" },
          // { xtype: "FRMapproval_st" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  