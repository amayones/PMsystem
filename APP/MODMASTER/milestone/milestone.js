Ext.define("TDK.MODMASTER.milestone.milestone", {
  extend: "Ext.form.Panel",
  alias: "widget.milestone",
  reference: "milestone",
  config: {},
  requires: [
    "TDK.MODMASTER.milestone.GRIDmilestone",
    "TDK.MODMASTER.milestone.Cmilestone",
    "TDK.MODMASTER.milestone.FRMmilestone",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cmilestone",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_milestone",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDmilestone" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Input Milestone", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });

    this.callParent(arguments);
  },
});
