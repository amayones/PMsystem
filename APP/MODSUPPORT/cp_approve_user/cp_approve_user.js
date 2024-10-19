Ext.define("TDK.MODSUPPORT.cp_approve_user.cp_approve_user", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_approve_user",
    reference: "cp_approve_user",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_approve_user.GRIDcp_approve_user",
      "TDK.MODSUPPORT.cp_approve_user.Ccp_approve_user",
      "TDK.MODSUPPORT.cp_approve_user.FRMcp_approve_user",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_approve_user",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_approve_user",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_approve_user" },
          { xtype: "FRMcp_approve_user" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  