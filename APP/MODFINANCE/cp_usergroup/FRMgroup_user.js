Ext.define("Ext.window.Window", {
  alias: "widget.FRMgroup_user",
  reference: "FRMgroup_user",
  title: "User Group Access",
  modal: true,
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.9,
  layout: "fit",
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  items: [
    //
    { xtype: MDLgroup_user },
  ],
});
