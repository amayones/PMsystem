Ext.define("TDK.MODREQUEST.approval_shortage.approval_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.approval_shortage",
    reference: "approval_shortage",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.approval_shortage.GRIDapproval_shortage",
      "TDK.MODREQUEST.approval_shortage.Capproval_shortage",
      "TDK.MODREQUEST.approval_shortage.FRMapproval_shortage",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Capproval_shortage",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_approval_shortage",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDapproval_shortage" },
          // { xtype: "FRMapproval_shortage" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  