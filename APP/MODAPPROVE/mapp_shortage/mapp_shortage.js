Ext.define("TDK.MODAPPROVE.mapp_shortage.mapp_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.mapp_shortage",
    reference: "mapp_shortage",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.mapp_shortage.GRIDmapp_shortage",
      "TDK.MODAPPROVE.mapp_shortage.Cmapp_shortage",
      "TDK.MODAPPROVE.mapp_shortage.FRMmapp_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cmapp_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_mapp_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDmapp_shortage" },
          { xtype: "FRMmapp_shortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  