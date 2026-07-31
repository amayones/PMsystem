Ext.define("TDK.MODSUPPORT.user_login.user_login", {
  extend: "Ext.form.Panel",
  alias: "widget.user_login",
  reference: "user_login",
  config: {},
  requires: [
    //
    "TDK.MODSUPPORT.user_login.GRIDuser_login",
    "TDK.MODSUPPORT.user_login.Cuser_login",
    "TDK.MODSUPPORT.user_login.FRMuser_login",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cuser_login",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_user_login",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDuser_login" },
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
            { xtype: "button", text: "Input User", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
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
