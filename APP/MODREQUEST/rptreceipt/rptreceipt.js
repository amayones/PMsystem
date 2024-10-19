Ext.define("TDK.MODREQUEST.rptreceipt.rptreceipt", {
    extend: "Ext.form.Panel",
    alias: "widget.rptreceipt",
    reference: "rptreceipt",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.rptreceipt.FRMrptreceipt",
      "TDK.MODREQUEST.rptreceipt.GRIDrptreceipt",
      "TDK.MODREQUEST.rptreceipt.Crptreceipt",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crptreceipt",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rptreceipt",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "FRMrptreceipt" },
          { xtype: "GRIDrptreceipt" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  