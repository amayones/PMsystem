var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.approval_shortage.FRMpopup_revise", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpopup_revise",
  reference: "FRMpopup_revise",
  title: "Confirmation Revise",
  modal: true,
  closeAction: "hide",
  centered: true,
  autoScroll: true,
  controller: "Capproval_shortage",
  width: mainpanel.getWidth() * 0.4,
  height: mainpanel.getHeight() * 0.25,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      frame: false,
      border: false,
      bodyPadding: "5 5 5 5",
      fieldDefaults: {
        labelAlign: "left",
        labelWidth: 85,
      },
      items: [
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [{ xtype: "textarea", name: "REVISI", fieldLabel: "NOTE", width: 500, labelWidth: 50, fieldCls: "fieldinput", readOnly: false }],
        },
      ],
    },
  ],
  tbar: [
    //
    "-",
    { xtype: "button", pid: "btunposting", text: "Revise", icon: vconfig.getstyle + "icon/unlock.png", tooltip: "Revise st", handler: "FRMbtunposting_click" },
  ],
});
