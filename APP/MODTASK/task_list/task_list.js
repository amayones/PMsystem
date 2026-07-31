Ext.define("TDK.MODTASK.task_list.task_list", {
  extend: "Ext.form.Panel",
  alias: "widget.task_list",
  reference: "task_list",
  config: {},
  requires: [
    //
    "TDK.MODTASK.task_list.GRIDtask_list",
    "TDK.MODTASK.task_list.Ctask_list",
    "TDK.MODTASK.task_list.FRMtask_list",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ctask_list",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_task_list",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDtask_list" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Add Task", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Task", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });
    this.callParent(arguments);
  },
});
