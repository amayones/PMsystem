Ext.define("TDK.MODREQUEST.rptst.rptst", {
    extend: "Ext.form.Panel",
    alias: "widget.rptst",
    reference: "rptst",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.rptst.FRMrptst",
      "TDK.MODREQUEST.rptst.GRIDrptst",
      "TDK.MODREQUEST.rptst.Crptst",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crptst",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rptst",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDrptst" },
          { xtype: "FRMrptst" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  