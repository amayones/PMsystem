Ext.define("TDK.MODAPPROVE.mapp_st.mapp_st", {
    extend: "Ext.form.Panel",
    alias: "widget.mapp_st",
    reference: "mapp_st",
    config: {},
    requires: [
      //
      "TDK.MODAPPROVE.mapp_st.GRIDmapp_st",
      "TDK.MODAPPROVE.mapp_st.Cmapp_st",
      "TDK.MODAPPROVE.mapp_st.FRMmapp_st",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Cmapp_st",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_mapp_st",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDmapp_st" },
          // { xtype: "FRMmapp_st" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  