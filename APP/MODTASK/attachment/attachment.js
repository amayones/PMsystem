Ext.define("TDK.MODTASK.attachment.attachment", {
  extend: "Ext.form.Panel",
  alias: "widget.attachment",
  reference: "attachment",
  config: {},
  requires: [
    "TDK.MODTASK.attachment.GRIDattachment",
    "TDK.MODTASK.attachment.Cattachment",
    "TDK.MODTASK.attachment.FRMattachment",
  ],
  constructor: function (config) {
    return this.callParent(arguments);
  },
  controller: "Cattachment",
  initComponent: function () {
    Ext.apply(this, {
      xtype: "panel",
      pid: "panel_attachment",
      layout: "card",
      frame: false,
      border: false,
      items: [
        { xtype: "GRIDattachment" },
      ],
      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",
          items: [
            "-",
            { xtype: "button", text: "", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_click" },
            "-",
            { xtype: "button", text: "Add Attachment", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Attachment", handler: "btnew_click" },
            "-",
            "->",
          ],
        },
      ],
    });
    this.callParent(arguments);
  },
});
