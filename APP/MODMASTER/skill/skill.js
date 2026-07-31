Ext.define("TDK.MODMASTER.skill.skill", {
  extend: "Ext.form.Panel",
  alias: "widget.skill",
  reference: "skill",
  config: {},
  requires: [
    //
    "TDK.MODMASTER.skill.GRIDskill",
    "TDK.MODMASTER.skill.Cskill",
    "TDK.MODMASTER.skill.FRMskill",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cskill",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_skill",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDskill" },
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
            { xtype: "button", text: "Input Skill", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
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
