Ext.define("TDK.MODMASTER.technology.technology", {
  extend: "Ext.form.Panel",
  alias: "widget.technology",
  reference: "technology",
  config: {},
  requires: [
    //
    "TDK.MODMASTER.technology.GRIDtechnology",
    "TDK.MODMASTER.technology.Ctechnology",
    "TDK.MODMASTER.technology.FRMtechnology",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Ctechnology",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_technology",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDtechnology" },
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
            { xtype: "button", text: "Input Technology", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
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
