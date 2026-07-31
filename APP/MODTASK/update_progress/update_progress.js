Ext.define("TDK.MODTASK.update_progress.update_progress", {
  extend: "Ext.form.Panel",
  alias: "widget.update_progress",
  reference: "update_progress",
  config: {},
  requires: [
    "TDK.MODTASK.update_progress.GRIDupdate_progress",
    "TDK.MODTASK.update_progress.Cupdate_progress",
    "TDK.MODTASK.update_progress.FRMupdate_progress",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cupdate_progress",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_update_progress",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDupdate_progress" },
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
