var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mdepartment.FRMmdepartment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmdepartment",
  reference: "FRMmdepartment",
  modal: true,
  title: "Input Master Data Department",
  closeAction: "hide",
  centered: true,
  controller: "Cmdepartment",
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
                    { xtype: "hidden", labelWidth: 120, width: 300, labelAlign: "left", fieldLabel: "DEFID", name: "DEFID", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "hidden", labelWidth: 120, width: 300, labelAlign: "left", fieldLabel: "DEFMODULE", name: "DEFMODULE", value: "MDEPARTMENT", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 200, fieldLabel: "CODE", name: "DEFCODE", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 300, fieldLabel: "DEPARTMENT", name: "DEFNAME", fieldCls: "fieldinput", readOnly: false },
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
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    close: function (formPanel) {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDmdepartment grid[pid=GRIDmdepartment]")[0];
        GRIDmain.getStore().load();
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
