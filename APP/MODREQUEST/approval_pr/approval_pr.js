Ext.define("TDK.MODREQUEST.approval_pr.approval_pr", {
    extend: "Ext.form.Panel",
    alias: "widget.approval_pr",
    reference: "approval_pr",
    config: {},
    requires: [
      //
      "TDK.MODREQUEST.approval_pr.GRIDapproval_pr",
      "TDK.MODREQUEST.approval_pr.Capproval_pr",
      "TDK.MODREQUEST.approval_pr.FRMapproval_pr",
    ],
    constructor: function (config) {
      return this.callParent(arguments);
    },
    //untuk include controller
    controller: "Capproval_pr",
    initComponent: function () {
      Ext.apply(this, {
        xtype: "panel",
        pid: "panel_approval_pr",
        layout: "card",
        frame: false,
        border: false,
        items: [
          //
          { xtype: "GRIDapproval_pr" },
          // { xtype: "FRMapproval_pr" },
        ],
      });
  
      this.callParent(arguments);
    },
  });
  