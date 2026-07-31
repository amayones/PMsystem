Ext.define("TDK.MODADMIN.branch.branch", {
  extend: "Ext.form.Panel",
  alias: "widget.branch",
  reference: "branch",
  config: {},
  requires: [
    "TDK.MODADMIN.branch.GRIDbranch",
    "TDK.MODADMIN.branch.Cbranch",
    "TDK.MODADMIN.branch.FRMbranch",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cbranch",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_branch",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDbranch" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Input Branch", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });

    this.callParent(arguments);
  },
});
