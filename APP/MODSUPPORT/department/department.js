Ext.define("TDK.MODSUPPORT.department.department", {
  extend: "Ext.form.Panel",
  alias: "widget.department",
  reference: "department",
  config: {},
  requires: [
    //
    "TDK.MODSUPPORT.department.GRIDdepartment",
    "TDK.MODSUPPORT.department.Cdepartment",
    "TDK.MODSUPPORT.department.FRMdepartment",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cdepartment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_department",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDdepartment" },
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
            { xtype: "button", text: "Input Department", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
            "-",
            "->",
          ],
          // other options....
        },
      ],
    });

    this.callParent(arguments);
  },
});
