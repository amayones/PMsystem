Ext.define("TDK.MODQA.bug_report.bug_report", {
  extend: "Ext.form.Panel",
  alias: "widget.bug_report",
  reference: "bug_report",
  config: {},
  requires: [
    "TDK.MODQA.bug_report.GRIDbug_report",
    "TDK.MODQA.bug_report.Cbug_report",
    "TDK.MODQA.bug_report.FRMbug_report",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cbug_report",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_bug_report",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDbug_report" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Bug Report", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Bug Report", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
