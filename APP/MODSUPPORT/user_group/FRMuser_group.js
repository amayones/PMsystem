var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODSUPPORT.user_group.FRMuser_group", {
  extend: "Ext.window.Window",
  alias: "widget.FRMuser_group",
  reference: "FRMuser_group",
  modal: true,
  title: "Create Group",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.2,
  height: mainpanel.getHeight() * 0.2,
  //y: -110,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "vbox", pack: "center", align: "stretch" },
      margin: "10 10 10 10",
      border: false,
      flex: 1,
      items: [
        { xtype: "displayfield", fieldLabel: "Input Nama Group:", name: "DEFCODE" },
        { xtype: "textfield", name: "DEFCODE", fieldCls: "fieldinput" },
        {
          xtype: "container",
          layout: { type: "hbox", pack: "center", align: "stretch", fieldCls: "fieldinput" },
          items: [
            {
              xtype: "button",
              text: "OK",
              pid: "btsave",
              width: 60,
              handler: function (btn) {
                try {
                  var FRMuser_group = btn.up("FRMuser_group");
                  FRMuser_group.handler_btsave_click(btn);
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
            { xtype: "tbspacer", width: 5 },
            {
              xtype: "button",
              text: "Cancel",
              pid: "btcancel",
              width: 60,
              handler: function (btn) {
                try {
                  var FRMuser_group = btn.up("FRMuser_group");
                  FRMuser_group.handler_btcancel_click(btn);
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          ],
        },
      ],
    },
  ],
  // ======================================================
  // HANDLER AREA
  validasi_save: function (btn) {
    try {
      var FRMuser_group = btn.up("FRMuser_group");
      var FRM = FRMuser_group.query("form")[0];

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.DEFCODE)) {
        COMP.TipToast.msgbox("Error", "Input Nama Group lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMuser_group = btn.up("FRMuser_group");
      var user_group = FRMuser_group.user_group;
      var GRIDuser_group = user_group.query("grid[pid=GRIDuser_group]")[0];

      var vdt = this.validasi_save(btn);
      if (vdt === false) {
        return false;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Konfirmasi Simpan Data",
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "create_group",
              vdata: Ext.encode(vdt.dtval),
            });

            var hasil = COMP.run.getservice(vconfig.service_api + "user_group/user_group", params, "POST", localStorage.getItem("TDK_JWT"));

            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                FRMuser_group.close();
                GRIDuser_group.getStore().load();
              } else {
                COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
              }
            }, this);
          }
        },
        this,
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btcancel_click: function (btn) {
    try {
      var FRMuser_group = btn.up("FRMuser_group");
      var FRM = FRMuser_group.query("form")[0];

      FRM.getForm().reset();
      FRMuser_group.close();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
