Ext.define("TDK.MODPROJECT.project_assignment.project_assignment", {
  extend: "Ext.form.Panel",
  alias: "widget.project_assignment",
  reference: "project_assignment",
  config: {},
  requires: [
    //
    "TDK.MODPROJECT.project_assignment.GRIDproject_assignment",
    "TDK.MODPROJECT.project_assignment.Cproject_assignment",
    "TDK.MODPROJECT.project_assignment.FRMproject_assignment",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_assignment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_assignment",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDproject_assignment" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Add Assignment", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Assignment", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });
    this.callParent(arguments);
  },
});
