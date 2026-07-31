Ext.define("TDK.MODPROJECT.issue_tracking.issue_tracking", {
  extend: "Ext.form.Panel",
  alias: "widget.issue_tracking",
  reference: "issue_tracking",
  config: {},
  requires: [
    "TDK.MODPROJECT.issue_tracking.GRIDissue_tracking",
    "TDK.MODPROJECT.issue_tracking.Cissue_tracking",
    "TDK.MODPROJECT.issue_tracking.FRMissue_tracking",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cissue_tracking",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_issue_tracking",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDissue_tracking" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Issue", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Issue", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
