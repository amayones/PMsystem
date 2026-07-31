Ext.define("TDK.MODTASK.task_assignment.task_assignment", {
  extend: "Ext.form.Panel",
  alias: "widget.task_assignment",
  reference: "task_assignment",
  config: {},
  requires: [
    //
    "TDK.MODTASK.task_assignment.GRIDtask_assignment",
    "TDK.MODTASK.task_assignment.Ctask_assignment",
    "TDK.MODTASK.task_assignment.FRMtask_assignment",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ctask_assignment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_task_assignment",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDtask_assignment" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", { xtype: "button", text: "Add Assignment", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Task Assignment", handler: "btnew_click" }, "-", "->"],
        },
      ],
    });
    this.callParent(arguments);
  },
});
