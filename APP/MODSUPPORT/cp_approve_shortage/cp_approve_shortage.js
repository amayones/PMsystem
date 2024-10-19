Ext.define("TDK.MODSUPPORT.cp_approve_shortage.cp_approve_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_approve_shortage",
    reference: "cp_approve_shortage",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_approve_shortage.GRIDcp_approve_shortage",
      "TDK.MODSUPPORT.cp_approve_shortage.Ccp_approve_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_approve_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_approve_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_approve_shortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  