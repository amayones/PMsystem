Ext.define("TDK.MODQA.bug_verification.bug_verification", {
  extend: "Ext.form.Panel",
  alias: "widget.bug_verification",
  reference: "bug_verification",
  config: {},
  requires: [
    "TDK.MODQA.bug_verification.GRIDbug_verification",
    "TDK.MODQA.bug_verification.Cbug_verification",
    "TDK.MODQA.bug_verification.FRMbug_verification",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cbug_verification",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_bug_verification",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDbug_verification" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Bug Verification", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Bug Verification", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
