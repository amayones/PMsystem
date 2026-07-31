Ext.define("TDK.MODFINANCE.payment.payment", {
  extend: "Ext.form.Panel",
  alias: "widget.payment",
  reference: "payment",
  config: {},
  requires: [
    "TDK.MODFINANCE.payment.GRIDpayment",
    "TDK.MODFINANCE.payment.Cpayment",
    "TDK.MODFINANCE.payment.FRMpayment",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cpayment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_payment",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDpayment" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Payment", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Payment", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
