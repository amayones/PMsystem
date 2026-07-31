Ext.define("TDK.MODFINANCE.invoice.invoice", {
  extend: "Ext.form.Panel",
  alias: "widget.invoice",
  reference: "invoice",
  config: {},
  requires: [
    "TDK.MODFINANCE.invoice.GRIDinvoice",
    "TDK.MODFINANCE.invoice.Cinvoice",
    "TDK.MODFINANCE.invoice.FRMinvoice",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cinvoice",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_invoice",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDinvoice" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Invoice", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Invoice", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
