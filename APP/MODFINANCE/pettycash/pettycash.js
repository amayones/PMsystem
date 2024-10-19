Ext.define("TDK.MODFINANCE.pettycash.pettycash", {
  extend: "Ext.form.Panel",
  alias: "widget.pettycash",
  reference: "pettycash",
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
      pid: "panel_pettycash",
      layout: "card",
      frame: false,
      border: false,
      items: [],
    });

    this.callParent(arguments);
  },
});
