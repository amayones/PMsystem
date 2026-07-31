var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODADMIN.client.FRMclient_category", {
  extend: "Ext.window.Window",
  alias: "widget.FRMclient_category",
  reference: "FRMclient_category",
  modal: true,
  title: "Input Client Category",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.2,
  height: mainpanel.getHeight() * 0.2,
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
        { xtype: "hiddenfield", name: "ID" },
        { xtype: "displayfield", fieldLabel: "Input Nama Category:", name: "NAMA_CATEGORY", labelWidth: 200 },
        { xtype: "textfield", name: "NAMA_CATEGORY", fieldCls: "fieldinput" },
        {
          xtype: "container",
          layout: { type: "hbox", pack: "center", align: "stretch" },
          items: [
            {
              xtype: "button",
              text: "OK",
              pid: "btsave",
              width: 60,
              handler: function (btn) {
                try {
                  var FRMclient_category = btn.up("FRMclient_category");
                  FRMclient_category.handler_btsave_click(btn);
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
                  var FRMclient_category = btn.up("FRMclient_category");
                  FRMclient_category.handler_btcancel_click(btn);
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
      var FRMclient_category = btn.up("FRMclient_category");
      var FRM = FRMclient_category.query("form")[0];

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_CATEGORY)) {
        COMP.TipToast.msgbox("Error", "Input Nama Client Category lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMclient_category = btn.up("FRMclient_category");
      var GRIDclient = FRMclient_category.client;
      var GRIDcategory = GRIDclient.query("grid[pid=GRIDclient_category]")[0];

      var vdt = this.validasi_save(btn);
      if (vdt === false) return false;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Konfirmasi Simpan Data",
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "proses_insert",
              vdata: Ext.encode(vdt.dtval),
            });

            var hasil = COMP.run.getservice(vconfig.service_api + "client_category/client_category", params, "POST", localStorage.getItem("TDK_JWT"));

            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                FRMclient_category.close();
                GRIDcategory.getStore().load();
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
      var FRMclient_category = btn.up("FRMclient_category");
      var FRM = FRMclient_category.query("form")[0];

      FRM.getForm().reset();
      FRMclient_category.close();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, {
        cls: "danger",
        delay: 2000,
      });
    }
  },
});
