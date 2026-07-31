Ext.define("TDK.MODPROJECT.project_closing.project_closing", {
  extend: "Ext.form.Panel",
  alias: "widget.project_closing",
  reference: "project_closing",
  config: {},
  requires: [
    "TDK.MODPROJECT.project_closing.GRIDproject_closing",
    "TDK.MODPROJECT.project_closing.Cproject_closing",
    "TDK.MODPROJECT.project_closing.FRMproject_closing",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject_closing",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project_closing",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDproject_closing" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Closing", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Closing", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
