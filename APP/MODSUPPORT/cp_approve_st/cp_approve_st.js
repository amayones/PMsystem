Ext.define("TDK.MODSUPPORT.cp_approve_st.cp_approve_st", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_approve_st",
    reference: "cp_approve_st",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_approve_st.GRIDcp_approve_st",
      "TDK.MODSUPPORT.cp_approve_st.Ccp_approve_st",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_approve_st",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_approve_st",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_approve_st" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  