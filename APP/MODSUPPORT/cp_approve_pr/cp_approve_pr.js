Ext.define("TDK.MODSUPPORT.cp_approve_pr.cp_approve_pr", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_approve_pr",
    reference: "cp_approve_pr",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_approve_pr.GRIDcp_approve_pr",
      "TDK.MODSUPPORT.cp_approve_pr.Ccp_approve_pr",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_approve_pr",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_approve_pr",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_approve_pr" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  