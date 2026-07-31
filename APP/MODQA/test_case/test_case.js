Ext.define("TDK.MODQA.test_case.test_case", {
  extend: "Ext.form.Panel",
  alias: "widget.test_case",
  reference: "test_case",
  config: {},
  requires: [
    "TDK.MODQA.test_case.GRIDtest_case",
    "TDK.MODQA.test_case.Ctest_case",
    "TDK.MODQA.test_case.FRMtest_case",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ctest_case",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_test_case",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDtest_case" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Test Case", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Test Case", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
