Ext.define("TDK.MODPROJECT.create_project.create_project", {
  extend: "Ext.form.Panel",
  alias: "widget.create_project",
  reference: "create_project",
  config: {},
  requires: [ 
    //
    "TDK.MODPROJECT.create_project.GRIDcreate_project",
    "TDK.MODPROJECT.create_project.Ccreate_project",
    "TDK.MODPROJECT.create_project.FRMcreate_project",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ccreate_project",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_create_project",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDcreate_project" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Input Project", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });

    this.callParent(arguments);
  },
});
