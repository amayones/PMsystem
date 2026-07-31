Ext.define("TDK.MODTASK.my_task.my_task", {
  extend: "Ext.form.Panel",
  alias: "widget.my_task",
  reference: "my_task",
  config: {},
  requires: [
    //
    "TDK.MODTASK.my_task.GRIDmy_task",
    "TDK.MODTASK.my_task.Cmy_task",
    "TDK.MODTASK.my_task.FRMmy_task",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cmy_task",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_my_task",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDmy_task" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: ["-", { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" }, "-", "->"],
        },
      ],
    });
    this.callParent(arguments);
  },
});
