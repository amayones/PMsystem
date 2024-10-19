var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.mvendor.FRMmvendor", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmvendor",
  reference: "FRMmvendor",
  modal: true,
  title: "Input Master Data Vendor/Supplier",
  closeAction: "hide",
  centered: true,
  controller: "Cmvendor",
  //y: -110,
  width: 730,
  height: 330,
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
          margin: 5,
          width: 700,
          height: 250,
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
                    { xtype: "hidden", width: 300, labelAlign: "left", fieldLabel: "SUPID", name: "SUPID", fieldCls: "fieldinput", readOnly: false },
                    { xtype: "textfield", fieldLabel: "CODE", name: "SUPCODE", width:200, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "SHORT NAME", name: "SUPSNAME", width:300, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "VENDOR/SUPPLIER", name: "SUPNAME", width:300, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textarea", fieldLabel: "ADDRESS", name: "SUPADDRESS", width:350, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "CITY", name: "SUPCITY", width:250, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "COUNTRY", name: "SUPCOUNTRY", width:250, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "CODE AREA", name: "SUPCODEAREA", width:250, fieldCls: "fieldinput", readOnly:false},
                  ],
                },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              margin: "10 0 0 0",
              items: [
                {
                  xtype: "container",
                  layout: "vbox",
                  items: [
                    { xtype: "textfield", fieldLabel: "POST CODE", name: "SUPPOSTCODE", width:200, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "NPWP", name: "SUPNPWP", width:200, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "CONTACT", name: "SUPCONTACT", width:250, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "EMAIL", name: "SUPEMAIL", width:250, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "PHONE 1", name: "SUPPHONE1", width:250, fieldCls: "fieldinput", readOnly:false},
                    { xtype: "textfield", fieldLabel: "PHONE 2", name: "SUPPHONE2", width:250, fieldCls: "fieldinput", readOnly:false},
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
        var GRIDmain = Ext.ComponentQuery.query("GRIDmvendor grid[pid=GRIDmvendor]")[0];
        GRIDmain.getStore().load();
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
