Ext.define("TDK.MODMASTER.employee.employee", {
  extend: "Ext.form.Panel",
  alias: "widget.employee",
  reference: "employee",
  config: {},
  requires: [ 
    //
    "TDK.MODMASTER.employee.GRIDemployee",
    "TDK.MODMASTER.employee.Cemployee",
    "TDK.MODMASTER.employee.FRMemployee",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cemployee",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_employee",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDemployee" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            //
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Input Employee", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });

    this.callParent(arguments);
  },
});
