Ext.define("TDK.MODFINANCE.reject_st.reject_st", {
  extend: "Ext.form.Panel",
  alias: "widget.reject_st",
  reference: "reject_st",
  config: {},
  requires: [
    //
    "TDK.MODFINANCE.reject_st.GRIDreject_st",
    "TDK.MODFINANCE.reject_st.Creject_st",
    "TDK.MODFINANCE.reject_st.FRMreject_st",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  //untuk include controller
  controller: "Creject_st",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_reject_st",
      layout: "card",
      frame: false,
      border: false,
      items: [
        //
        { xtype: "GRIDreject_st" },
      ],
    });

    this.callParent(arguments);
  },
});
