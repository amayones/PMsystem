Ext.define("TDK.MODREQUEST.dok_kurang.dok_kurang", {
  extend: "Ext.form.Panel",
  alias: "widget.dok_kurang",
  reference: "dok_kurang",
  config: {},
  requires: [
    "TDK.MODREQUEST.dok_kurang.GRIDdok_kurang", //pastikan GRID ada
    "TDK.MODREQUEST.dok_kurang.Cdok_kurang",
    "TDK.MODREQUEST.dok_kurang.FRMdok_kurang" //pastikan FRM ada
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdok_kurang",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_dok_kurang",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDdok_kurang" }, //pastikan GRID ada
        { xtype: "FRMdok_kurang" }  //pastikan FRM ada
      
      ],
    });

    this.callParent(arguments);
  },
});
