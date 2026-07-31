var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODSUPPORT.user_login.FRMuser_login", {
  extend: "Ext.window.Window",
  alias: "widget.FRMuser_login",
  reference: "FRMuser_login",
  modal: true,
  title: "Input User",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.45,
  height: mainpanel.getHeight() * 0.45,
  //y: -110,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "vbox", align: "stretch" },
      flex: 1,
      scrollable: false,
      items: [
        {
          xtype: "container",
          layout: { type: "hbox", align: "stretch" },
          margin: "10 10 10 10",
          height: 130,
          items: [
            {
              xtype: "container",
              layout: { type: "vbox", align: "stretch" },
              defaults: {
                margin: "0 0 8 0",
              },
              flex: 1,
              items: [
                { xtype: "hiddenfield", name: "USERID" },
                {
                  xtype: "container",
                  layout: { type: "hbox", align: "stretch" },
                  defaults: {
                    margin: "0 5 0 0",
                  },
                  items: [
                    { xtype: "textfield", fieldLabel: "User Login", name: "USERLOGIN", fieldCls: "fieldinput" },
                    { xtype: "textfield", fieldLabel: "Username", name: "USERNAME", fieldCls: "fieldinput", flex: 1 },
                  ],
                },
                {
                  xtype: "container",
                  layout: { type: "hbox", align: "stretch" },
                  defaults: {
                    margin: "0 5 0 0",
                  },
                  items: [
                    {
                      xtype: "combo",
                      fieldLabel: "Status Aktif",
                      name: "USERACTIVE",
                      editable: false,
                      queryMode: "local",
                      displayField: "text",
                      valueField: "value",
                      store: [
                        {
                          value: "YES",
                          text: "YES",
                        },
                        {
                          value: "NO",
                          text: "NO",
                        },
                      ],
                      fieldCls: "fieldinput",
                    },
                    {
                      xtype: "combobox",
                      store: {
                        autoLoad: true,
                        proxy: {
                          type: "ajax",
                          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                          actionMethods: { read: "POST" },
                          url: vconfig.service_api + "user_login/user_login",
                          extraParams: {
                            method: "read_usergroup",
                          },
                          reader: {
                            type: "json",
                            rootProperty: "Rows",
                          },
                        },
                      },
                      valueField: "DEFCODE",
                      displayField: "DEFCODE",
                      fieldLabel: "User Group:",
                      name: "USERGROUP",
                      editable: false,
                      fieldCls: "fieldinput",
                      flex: 1,
                    },
                  ],
                },
                { xtype: "textfield", fieldLabel: "Email", name: "USEREMAIL", fieldCls: "fieldinput", flex: 1 },
                { xtype: "textfield", inputType: "password", fieldLabel: "Password", name: "USERPASSWORD", fieldCls: "fieldinput", flex: 1 },
              ],
            },
          ],
        },

        {
          xtype: "grid",
          flex: 1,
          pid: "FRMuser_login",
          emptyText: "No Matching Records",
          plugins: ["filterfield"],
          autoScroll: true,

          store: {
            data: [],
          },

          viewConfig: {
            enableTextSelection: true,
          },

          columns: {
            defaults: {
              sortable: true,
              filter: {
                xtype: "textfield",
              },
            },

            items: [
              { header: "KODE", dataIndex: "KODE", width: 120 },
              { header: "DEPARTMENT", dataIndex: "NAMA_DEPARTMENT", flex: 1 },
            ],
          },

          dockedItems: [
            {
              xtype: "toolbar",
              dock: "top",

              items: [
                "-",
                {
                  xtype: "button",
                  text: "Pilih Department",
                  icon: vconfig.getstyle + "icon/add%20row.ico",
                  pid: "btpilih",
                  tooltip: "Pilih Department",

                  handler: function (btn) {
                    try {
                      var FRMuser_login = btn.up("FRMuser_login");
                      FRMuser_login.handler_btpilih_click(btn);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, {
                        cls: "danger",
                        delay: 2000,
                      });
                    }
                  },
                },

                "->",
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
        "-",
        {
          xtype: "button",
          text: "Save",
          pid: "btsave",
          icon: vconfig.getstyle + "icon/save.ico",
          tooltip: "Save data",
          handler: function (btn) {
            try {
              var FRMuser_login = btn.up("FRMuser_login");
              FRMuser_login.handler_btsave_click(btn);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
        {
          xtype: "button",
          text: "Delete",
          pid: "btdelete",
          icon: vconfig.getstyle + "icon/delete.ico",
          tooltip: "Delete data",
          handler: function (btn) {
            try {
              var FRMuser_login = btn.up("FRMuser_login");
              FRMuser_login.handler_btdelete_click(btn);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
        "-",
        "->",
      ],
      // other options....
    },
  ],
  listeners: {
    show: function (win) {
      var btdelete = win.down("button[pid=btdelete]");
      if (btdelete) {
        btdelete.setVisible(win.isEdit === true);
      }
    },
  },
  // ======================================================
  // HANDLER AREA
  validasi_save: function (btn) {
    try {
      var FRMuser_login = btn.up("FRMuser_login");
      var FRM = FRMuser_login.query("form")[0];
      var isEdit = FRMuser_login.isEdit === true;

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.USERLOGIN)) {
        COMP.TipToast.msgbox("Error", "Input User Login lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USERNAME)) {
        COMP.TipToast.msgbox("Error", "Input Username lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USERACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Aktif lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USERGROUP)) {
        COMP.TipToast.msgbox("Error", "Pilih User Group lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USEREMAIL)) {
        COMP.TipToast.msgbox("Error", "Input Email lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (!isEdit && Ext.isEmpty(dtval.USERPASSWORD)) {
        COMP.TipToast.msgbox("Error", "Input Password lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      var GRIDdetail = FRMuser_login.query("grid[pid=FRMuser_login]")[0];
      var vdetail = [];

      GRIDdetail.getStore()
        .getDataSource()
        .each(function (rec) {
          vdetail.push(rec.data);
        });

      if (vdetail.length === 0) {
        COMP.TipToast.msgbox("Error", "Pilih minimal 1 Department lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval, vdetail: vdetail };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMuser_login = btn.up("FRMuser_login");
      var user_login = FRMuser_login.user_login;
      var GRIDuser_login = user_login.query("grid[pid=GRIDuser_login]")[0];

      var vdt = FRMuser_login.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMuser_login.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
            vdetail: Ext.encode(vdt.vdetail),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "user_login/user_login", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMuser_login.close();
              GRIDuser_login.getStore().reload();
            } else {
              COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
            }
          });
        },
        this,
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btpilih_click: function (btn) {
    try {
      var FRMuser_login = btn.up("FRMuser_login");
      var popup = Ext.create("TDK.MODSUPPORT.user_login.popup_department", {});
      popup.FRMuser_login = FRMuser_login;
      popup.show();
      popup.loadDepartment();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btdelete_click: function (btn) {
    try {
      var FRMuser_login = btn.up("FRMuser_login");
      var user_login = FRMuser_login.user_login;
      var GRIDuser_login = user_login.query("grid[pid=GRIDuser_login]")[0];

      var FRM = FRMuser_login.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.USERID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data user_login ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            USERID: dtval.USERID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "user_login/user_login", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMuser_login.close();
              GRIDuser_login.getStore().reload();
            } else {
              COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
            }
          });
        },
        this,
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
