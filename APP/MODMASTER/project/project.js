Ext.define("TDK.MODMASTER.project.project", {
  extend: "Ext.form.Panel",
  alias: "widget.project",
  reference: "project",
  config: {},
  requires: [ 
    //
    "TDK.MODMASTER.project.GRIDproject",
    "TDK.MODMASTER.project.Cproject",
    "TDK.MODMASTER.project.FRMproject",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cproject",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_project",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDproject" },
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
