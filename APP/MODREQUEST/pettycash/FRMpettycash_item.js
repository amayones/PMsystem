var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.pettycash.FRMpettycash_item", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpettycash_item",
  reference: "FRMpettycash_item",
  modal: true,
  title: "Input Item Description",
  closeAction: "hide",
  centered: true,
  controller: "Cpettycash",
  //y: -110,
  width: mainpanel.getWidth() * 0.9,
  height: mainpanel.getHeight() * 0.9,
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
                    { xtype: "textfield", fieldLabel: "GL ACCOUNT", name: "GL_ACCOUNT", width: 190, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "GL_DESCRIPTION", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                    { xtype: "button", margin: "5 0 0 0", pid: "btsearch_glaccount", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search GL Account" },
                  ],
                },
                {
                  xtype: "container",
                  layout: "box",
                  items: [
                    { xtype: "textfield", fieldLabel: "COST CENTER", name: "CC_NO", width: 190, fieldCls: "fieldlock", readOnly: true },
                    { xtype: "textfield", name: "CC_DESCRIPTION", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                    { xtype: "button", margin: "5 0 0 0", pid: "btsearch_costcenter", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search Cost Center" },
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
                    { xtype: "currencyfield", fieldLabel: "AMOUNT", name: "CURR_AMOUNT", width: 250, fieldCls: "fieldinput", readOnly: false, value: 0, hideTrigger: true },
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
        { xtype: "button", pid: "btsave_item", text: "Save", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save PR Expense" },
        "-",
        "->",
      ],
      // other options....
    },
  ],
});
