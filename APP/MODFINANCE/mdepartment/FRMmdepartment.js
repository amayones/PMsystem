var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mdepartment.FRMmdepartment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmdepartment",
  reference: "FRMmdepartment",
  modal: true,
  title: "Input Master Data Department",
  closeAction: "destroy",
  centered: true,
  //y: -110,
  width: 500,
  // height: 300,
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
          // height: 220,
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: "vbox",
              margin: "0 0 0 0",
              items: [
                {
                  xtype: "container",
                  layout: "vbox",
                  items: [
                    { xtype: "hidden", labelWidth: 120, width: 300, labelAlign: "left", fieldLabel: "DEFID", name: "DEFID", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "hidden", labelWidth: 120, width: 300, labelAlign: "left", fieldLabel: "DEFMODULE", name: "DEFMODULE", value: "MDEPARTMENT", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 200, fieldLabel: "CODE", name: "DEFCODE", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", labelWidth: 80, width: 300, fieldLabel: "DEPARTMENT", name: "DEFNAME", fieldCls: "fieldinput", readOnly: false, margin: "5 10 5 0" },
                  ],
                },
              ],
            },
          ],
        },
        {
          xtype: "grid",
          pid: "GRIDarea_approval",
          emptyText: "No Matching Records",
          autoScroll: true,
          flex: 1,
          store: {
            data: [
              //
              { MODULE_CODE: "PR" },
              { MODULE_CODE: "SETTLEMENT" },
              // { MODULE_CODE: "RECEIPT" },
              { MODULE_CODE: "SHORTAGE" },
            ],
          },
          plugins: ["filterfield"],
          viewConfig: {
            enableTextSelection: true,
          },
          columns: {
            default: {
              width: 70,
              sortable: true,
            },
            items: [
              //
              { xtype: "rownumberer" },
              { text: "NAMA MODUL", dataIndex: "MODULE_CODE", flex: 1, sortable: false, menuDisabled: true },
            ],
          },
          dockedItems: [
            {
              xtype: "toolbar",
              height: 30,
              dock: "top",
              items: [
                "-", //
                { xtype: "component", html: "Hak Akses Modul Approval" },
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
        { xtype: "button", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input" },
        { xtype: "button", pid: "btcreate", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save data" },
        { xtype: "button", pid: "btdelete", icon: vconfig.getstyle + "icon/cancel.png", tooltip: "Delete data" },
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
  },
});
