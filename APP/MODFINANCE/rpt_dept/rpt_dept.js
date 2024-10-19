Ext.define("TDK.MODFINANCE.rpt_dept.rpt_dept", {
    extend: "Ext.form.Panel",
    alias: "widget.rpt_dept",
    reference: "rpt_dept",
    config: {},
    requires: [
      //
      "TDK.MODFINANCE.rpt_dept.GRIDrpt_dept",
      "TDK.MODFINANCE.rpt_dept.Crpt_dept",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Crpt_dept",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_rpt_dept",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDrpt_dept" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  