var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mcostcenter.FRMmcostcenter", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmcostcenter",
  reference: "FRMmcostcenter",
  modal: true,
  title: "Input Master Data Cost Center",
  closeAction: "hide",
  centered: true,
  controller: "Cmcostcenter",
  //y: -110,
  width: 500,
  height: 300,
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
        labelWidth: 100,
        margin: "5 10 0 0",
      },
      items: [
        {
          xtype: "fieldset",
          layout: "hbox",
          title: "",
          margin: 4,
          width: 475,
          height: 220,
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: "vbox",
              margin: "10 0 0 0",
              items: [
                {
                  xtype: "container",
                  layout: "vbox",
                  items: [
                    { xtype: "hidden", width: 300, labelAlign: "left", fieldLabel: "CTID", name: "CTID", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 200, fieldLabel: "CODE", name: "CTCODE", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 300, fieldLabel: "COST CENTER", name: "CTNAME", fieldCls: "fieldinput", readOnly: false },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    { xtype: "tbspacer", height: 5 },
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
        { xtype: "button", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input", handler: "btnew_click" },
        { xtype: "button", pid: "btcreate",icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save data", handler: "btcreate_click" },
        { xtype: "button", pid: "btdelete",icon: vconfig.getstyle + "icon/cancel.png", tooltip: "Delete data", handler: "btdelete_click" },
        "-",
        "->",
      ],
      // other options....
    },
  ],
  listeners: {
    afterlayout: function (cmp) {
      try {
        //
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    close: function (formPanel) {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDmcostcenter grid[pid=GRIDmcostcenter]")[0];
        GRIDmain.getStore().load();
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
