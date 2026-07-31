Ext.define("TDK.MODQA.testing_result.testing_result", {
  extend: "Ext.form.Panel",
  alias: "widget.testing_result",
  reference: "testing_result",
  config: {},
  requires: [
    "TDK.MODQA.testing_result.GRIDtesting_result",
    "TDK.MODQA.testing_result.Ctesting_result",
    "TDK.MODQA.testing_result.FRMtesting_result",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ctesting_result",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_testing_result",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDtesting_result" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Testing Result", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Testing Result", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
