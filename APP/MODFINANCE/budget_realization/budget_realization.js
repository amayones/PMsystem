Ext.define("TDK.MODFINANCE.budget_realization.budget_realization", {
  extend: "Ext.form.Panel",
  alias: "widget.budget_realization",
  reference: "budget_realization",
  config: {},
  requires: [
    "TDK.MODFINANCE.budget_realization.GRIDbudget_realization",
    "TDK.MODFINANCE.budget_realization.Cbudget_realization",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cbudget_realization",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_budget_realization",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDbudget_realization" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
