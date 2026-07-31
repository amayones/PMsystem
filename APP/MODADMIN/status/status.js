Ext.define("TDK.MODADMIN.status.status", {
  extend: "Ext.form.Panel",
  alias: "widget.status",
  reference: "status",
  config: {},
  requires: [
    "TDK.MODADMIN.status.GRIDstatus",
    "TDK.MODADMIN.status.Cstatus",
    "TDK.MODADMIN.status.FRMstatus",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cstatus",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_status",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDstatus" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Input Status", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });

    this.callParent(arguments);
  },
});