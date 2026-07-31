Ext.define("TDK.MODPROJECT.project_progress.project_progress", {
  extend: "Ext.form.Panel",
  alias: "widget.project_progress",
  reference: "project_progress",
  config: {},
  requires: [
    "TDK.MODPROJECT.project_progress.GRIDproject_progress",
    "TDK.MODPROJECT.project_progress.Cproject_progress",
    "TDK.MODPROJECT.project_progress.FRMproject_progress",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_progress",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_progress",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDproject_progress" },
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
