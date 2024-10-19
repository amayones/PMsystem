var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.dok_kurang.FRMdok_kurang_item", {
  extend: "Ext.window.Window",
  alias: "widget.FRMdok_kurang_item",
  reference: "FRMdok_kurang_item",
  modal: true,
  title: "Input Item Description",
  closeAction: "destroy",
  centered: true,
  autoScroll: true,
  controller: "Cdok_kurang",
  //y: -110,
  width: mainpanel.getWidth() * 0.4,
  height: mainpanel.getHeight() * 0.4,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      border: false,
      frame: false,
      fieldDefaults: {
        labelAlign: "right",
        labelWidth: 90,
        margin: "5 10 0 0",
      },
      items: [
        {
          xtype: "container",
          layout: "hbox",
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: "vbox",
              items: [
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "GL ACCOUNT", name: "GL_ACCOUNT", width: 150, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "GL_DESCRIPTION", width: 250, fieldCls: "fieldlock", readOnly: true, value: "OPEN" },
                    { xtype: "button", margin: "5 0 0 0", pid: "btsearch", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search GL Account" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "COST CENTER", name: "CC_NO", width: 150, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "CC_DESCRIPTION", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                    { xtype: "button", margin: "5 0 0 0", pid: "btsearch", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search Cost Center" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "hbox",
                  items: [
                    //
                    { xtype: "textarea", fieldLabel: "ITEM", name: "ITEM_DESCRIPTION", height: 100, width: 400, fieldCls: "fieldinput", enforceMaxLength: true, maxLength: 190, emptyText: "minimal 20 karakter" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "hbox",
                  items: [
                    //
                    { xtype: "textfield", fieldLabel: "AMOUNT", name: "CURR", width: 150, fieldCls: "fieldlock", readOnly: true, value: "" },
                    { xtype: "currencyfield", name: "CURR_AMOUNT", width: 200, fieldCls: "fieldinput", readOnly: false, value: 0, hideTrigger: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  dockedItems: [
    {
      xtype: "toolbar",
      height: 30,
      dock: "top",
      items: [
        //
        { xtype: "tbspacer", width: 10 },
        "-",
        { xtype: "button", pid: "btsave", text: "Save", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save PR Expense" },
        "-",
        "->",
      ],
      // other options....
    },
  ],
});
