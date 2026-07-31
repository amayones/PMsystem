Ext.define("TDK.MODADMIN.company.company", {
  extend: "Ext.form.Panel",
  alias: "widget.company",
  reference: "company",
  config: {},
  requires: [
    "TDK.MODADMIN.company.GRIDcompany",
    "TDK.MODADMIN.company.Ccompany",
    "TDK.MODADMIN.company.FRMcompany",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Ccompany",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_company",
      layout: "card",
      frame: false,
      border: false,
      items: [{ xtype: "GRIDcompany" }],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Input Company", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });

    this.callParent(arguments);
  },
});
