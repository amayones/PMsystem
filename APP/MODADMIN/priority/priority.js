Ext.define("TDK.MODADMIN.priority.priority", {
  extend: "Ext.form.Panel",
  alias: "widget.priority",
  reference: "priority",
  config: {},
  requires: ["TDK.MODADMIN.priority.GRIDpriority", "TDK.MODADMIN.priority.Cpriority", "TDK.MODADMIN.priority.FRMpriority"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cpriority",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_priority",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDpriority" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Input Priority", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });

    this.callParent(arguments);
  },
});
