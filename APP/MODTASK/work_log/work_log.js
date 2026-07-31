Ext.define("TDK.MODTASK.work_log.work_log", {
  extend: "Ext.form.Panel",
  alias: "widget.work_log",
  reference: "work_log",
  config: {},
  requires: [
    "TDK.MODTASK.work_log.GRIDwork_log",
    "TDK.MODTASK.work_log.Cwork_log",
    "TDK.MODTASK.work_log.FRMwork_log",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cwork_log",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_work_log",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDwork_log" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Work Log", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Work Log", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
