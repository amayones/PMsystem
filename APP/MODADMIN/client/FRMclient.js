var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODADMIN.client.FRMclient", {
  extend: "Ext.window.Window",
  alias: "widget.FRMclient",
  reference: "FRMclient",
  modal: true,
  title: "Input Client",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.35,
  height: mainpanel.getHeight() * 0.35,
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
          layout: { type: "vbox", align: "stretch" },
          margin: "10 10 10 10",
          defaults: { margin: "0 0 8 0" },
          flex: 1,
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "KODE" },
            { xtype: "hiddenfield", name: "KODE_CATEGORY" },
            { xtype: "textfield", fieldLabel: "NAMA CLIENT", name: "NAMA_CLIENT", fieldCls: "fieldinput" },
            { xtype: "textfield", fieldLabel: "NAMA CONTACT", name: "CONTACT", fieldCls: "fieldinput" },
            { xtype: "textareafield", fieldLabel: "ALAMAT", name: "ALAMAT", fieldCls: "fieldinput", height: 60 },
            { xtype: "textfield", fieldLabel: "PHONE", name: "PHONE", fieldCls: "fieldinput", maskRe: /[0-9]/, stripCharsRe: /[^0-9]/g },
            { xtype: "textfield", fieldLabel: "EMAIL", name: "EMAIL", fieldCls: "fieldinput" },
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
              var FRMclient = btn.up("FRMclient");
              FRMclient.handler_btsave_click(btn);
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
              var FRMclient = btn.up("FRMclient");
              FRMclient.handler_btdelete_click(btn);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
        "-",
        "->",
      ],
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
      var FRMclient = btn.up("FRMclient");
      var FRM = FRMclient.query("form")[0];

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_CLIENT)) {
        COMP.TipToast.msgbox("Error", "Input Nama Client lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.CONTACT)) {
        COMP.TipToast.msgbox("Error", "Input Nama Contact lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.ALAMAT)) {
        COMP.TipToast.msgbox("Error", "Input Alamat lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.PHONE)) {
        COMP.TipToast.msgbox("Error", "Input Phone lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (/[^0-9]/.test(dtval.PHONE)) {
        COMP.TipToast.msgbox("Error", "Phone hanya boleh angka", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.EMAIL)) {
        COMP.TipToast.msgbox("Error", "Input Email lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMclient = btn.up("FRMclient");
      var client = FRMclient.client;

      var vdt = FRMclient.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMclient.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;
          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "client/client", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMclient.close();
              client.load_client_list(client.currentCategory);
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

  handler_btdelete_click: function (btn) {
    try {
      var FRMclient = btn.up("FRMclient");
      var client = FRMclient.client;

      var FRM = FRMclient.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data client ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "client/client", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMclient.close();
              client.load_client_list(client.currentCategory);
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
