Ext.define("TDK.MODPROJECT.project_schedule.project_schedule", {
  extend: "Ext.form.Panel",
  alias: "widget.project_schedule",
  reference: "project_schedule",
  config: {},
  requires: [
    "TDK.MODPROJECT.project_schedule.GRIDproject_schedule",
    "TDK.MODPROJECT.project_schedule.Cproject_schedule",
    "TDK.MODPROJECT.project_schedule.FRMproject_schedule",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_schedule",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_schedule",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDproject_schedule" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Schedule", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Schedule", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
