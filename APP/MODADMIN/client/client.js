Ext.define("TDK.MODADMIN.client.client", {
  extend: "Ext.form.Panel",
  alias: "widget.client",
  reference: "client",
  config: {},
  requires: [
    //
    "TDK.MODADMIN.client.GRIDclient",
    "TDK.MODADMIN.client.Cclient",
    "TDK.MODADMIN.client.FRMclient",
    "TDK.MODADMIN.client.FRMclient_category",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cclient",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_client",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDclient" },
      ],
    });

    this.callParent(arguments);
  },
});