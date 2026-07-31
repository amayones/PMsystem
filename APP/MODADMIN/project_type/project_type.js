Ext.define("TDK.MODADMIN.project_type.project_type", {
  extend: "Ext.form.Panel",
  alias: "widget.project_type",
  reference: "project_type",
  config: {},
  requires: ["TDK.MODADMIN.project_type.GRIDproject_type", "TDK.MODADMIN.project_type.Cproject_type", "TDK.MODADMIN.project_type.FRMproject_type"],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_type",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_type",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDproject_type" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Input Project Type", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });

    this.callParent(arguments);
  },
});
