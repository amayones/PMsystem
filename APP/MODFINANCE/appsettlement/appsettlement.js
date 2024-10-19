Ext.define("TDK.MODFINANCE.appsettlement.appsettlement", {
  extend: "Ext.form.Panel",
  alias: "widget.appsettlement",
  reference: "appsettlement",
  config: {},
  requires: [
    //
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_appsettlement",
      layout: "card",
      frame: false,
      border: false,
      items: [],
    });

    this.callParent(arguments);
  },
});
