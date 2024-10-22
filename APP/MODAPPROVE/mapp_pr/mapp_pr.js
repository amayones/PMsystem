Ext.define("TDK.MODAPPROVE.mapp_pr.mapp_pr", {
    extend: "Ext.form.Panel",
    alias: "widget.mapp_pr",
    reference: "mapp_pr",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.mapp_pr.GRIDmapp_pr",
      "TDK.MODAPPROVE.mapp_pr.Cmapp_pr",
      "TDK.MODAPPROVE.mapp_pr.FRMmapp_pr",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cmapp_pr",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_mapp_pr",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDmapp_pr" },
          // { xtype: "FRMmapp_pr" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  