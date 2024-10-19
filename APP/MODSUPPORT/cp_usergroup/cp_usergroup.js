Ext.define("TDK.MODSUPPORT.cp_usergroup.cp_usergroup", {
    extend: "Ext.form.Panel",
    alias: "widget.cp_usergroup",
    reference: "cp_usergroup",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.cp_usergroup.GRIDcp_usergroup",
      "TDK.MODSUPPORT.cp_usergroup.Ccp_usergroup",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Ccp_usergroup",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_cp_usergroup",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDcp_usergroup" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  