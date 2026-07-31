Ext.define("TDK.MODSUPPORT.user_group.user_group", {
    extend: "Ext.form.Panel",
    alias: "widget.user_group",
    reference: "user_group",
    config: {},
    requires: [
      //
      "TDK.MODSUPPORT.user_group.GRIDuser_group",
      "TDK.MODSUPPORT.user_group.Cuser_group",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cuser_group",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_user_group",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDuser_group" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  