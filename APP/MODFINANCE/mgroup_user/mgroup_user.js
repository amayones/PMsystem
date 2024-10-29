Ext.define("TDK.MODFINANCE.mgroup_user.mgroup_user", {
  extend: "Ext.form.Panel",
  alias: "widget.mgroup_user",
  reference: "mgroup_user",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.mgroup_user.Cmgroup_user",
    "TDK.MODFINANCE.mgroup_user.FRMmgroup_user",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Cmgroup_user",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_mgroup_user",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "FRMmgroup_user" },
      ],
    });

    this.callParent(arguments);
  },
});
