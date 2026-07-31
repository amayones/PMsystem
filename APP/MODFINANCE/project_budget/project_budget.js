Ext.define("TDK.MODFINANCE.project_budget.project_budget", {
  extend: "Ext.form.Panel",
  alias: "widget.project_budget",
  reference: "project_budget",
  config: {},
  requires: [
    "TDK.MODFINANCE.project_budget.GRIDproject_budget",
    "TDK.MODFINANCE.project_budget.Cproject_budget",
    "TDK.MODFINANCE.project_budget.FRMproject_budget",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_budget",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_budget",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDproject_budget" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Budget", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Budget", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
