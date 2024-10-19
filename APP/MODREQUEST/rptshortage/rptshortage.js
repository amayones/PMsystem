Ext.define("TDK.MODREQUEST.rptshortage.rptshortage", {
    extend: "Ext.form.Panel",
    alias: "widget.rptshortage",
    reference: "rptshortage",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.rptshortage.FRMrptshortage",
      "TDK.MODREQUEST.rptshortage.GRIDrptshortage",
      "TDK.MODREQUEST.rptshortage.Crptshortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crptshortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rptshortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDrptshortage" },
          { xtype: "FRMrptshortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  