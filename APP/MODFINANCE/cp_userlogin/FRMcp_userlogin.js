var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.cp_userlogin.FRMcp_userlogin", {
  extend: "Ext.window.Window",
  alias: "widget.FRMcp_userlogin",
  reference: "FRMcp_userlogin",
  modal: true,
  closeAction: "hide",
  centered: true,
  controller: "Ccp_userlogin",
  title: "INPUT USERLOGIN",
  width: mainpanel.getWidth() * 0.4,
  height: mainpanel.getHeight() * 0.45,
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
        //
        { xtype: "numberfield", name: "USERID", hidden: true, value: 0 },
        { xtype: "textfield", name: "DTPROCESS", hidden: true, value: "" },
        { xtype: "textfield", name: "USERLOGIN", fieldLabel: "Userlogin", width: 200, fieldCls: "fieldinput", readOnly: false },
        { xtype: "textfield", name: "USERNAME", fieldLabel: "Username", width: 400, fieldCls: "fieldinput", readOnly: false },
        { xtype: "textfield", name: "USEREMAIL", fieldLabel: "Email", width: 400, fieldCls: "fieldinput", readOnly: false },
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [
            { xtype: "textfield", name: "USERDEPT", fieldLabel: "Department", width: 170, fieldCls: "fieldlock", readOnly: true },
            {
              xtype: "combobox",
              margin: "0 0 0 5",
              name: "DEPTNAME",
              width: 300,
              displayField: "DEPTNAME",
              valueField: "DEPTNAME",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              minChars: 0,
              anyMatch: true,
              value: "NO",
              store: {
                autoLoad: true,
                remoteSort: true,
                remoteFilter: true,
                pageSize: 20,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "mdepartment/mdepartments",
                  extraParams: {
                    method: "read_data",
                  },
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                    totalProperty: "TotalRows",
                    successProperty: "success",
                  },
                },
              },
              listeners: {
                select: function (cmp, rec) {
                  var FRM = Ext.ComponentQuery.query("FRMcp_userlogin form")[0];
                  FRM.getForm().setValues({
                    USERDEPT: rec.data.DEPTCODE,
                  });
                },
              },
            },
          ],
        },
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [
            {
              xtype: "combobox",
              name: "USERACTIVE",
              fieldLabel: "Status Aktif",
              width: 200,
              displayField: "DEFNAME",
              valueField: "DEFCODE",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              minChars: 0,
              anyMatch: true,
              value: "NO",
              store: new Ext.data.Store({
                data: [
                  { DEFCODE: "YES", DEFNAME: "YES" },
                  { DEFCODE: "NO", DEFNAME: "NO" },
                ],
                fields: ["DEFCODE", "DEFVAL"],
              }),
            },
          ],
        },
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [
            {
              xtype: "combobox",
              name: "USERGROUP",
              fieldLabel: "User Group",
              width: 250,
              displayField: "DEFNAME",
              valueField: "DEFCODE",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              minChars: 0,
              anyMatch: true,
              value: "NO",
              store: new Ext.data.Store({
                data: [
                  { DEFCODE: "GROUP_APPROVE", DEFNAME: "GROUP_APPROVE" },
                  { DEFCODE: "GROUP_PR", DEFNAME: "GROUP_PR" },
                  { DEFCODE: "GROUP_ADMIN", DEFNAME: "GROUP_ADMIN" },
                  { DEFCODE: "GROUP_SUPPORT", DEFNAME: "GROUP_SUPPORT" },
                  { DEFCODE: "GROUP_FINANCE", DEFNAME: "GROUP_FINANCE" },
                  { DEFCODE: "GROUP_SECTION", DEFNAME: "GROUP_SECTION" },
                ],
                fields: ["DEFCODE", "DEFVAL"],
              }),
            },
          ],
        },
        {
          xtype: "container",
          layout: "hbox",
          items: [{ xtype: "textfield", width: 250, fieldLabel: "Password", name: "USERPASSWORD", fieldCls: "fieldinput", readOnly: false, inputType: "password" }],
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
        { xtype: "button", icon: vconfig.getstyle + "icon/save.ico", text: "Save", tooltip: "Save data", handler: "btsave_click" },
        { xtype: "button", icon: vconfig.getstyle + "icon/delete.png", text: "Delete", tooltip: "Delete data", handler: "btdelete_click" },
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
    beforeClose: function (formPanel) {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDcp_userlogin grid[pid=GRIDcp_userlogin]")[0];
        GRIDmain.getStore().load();
        GRIDmain.updateLayout();
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
