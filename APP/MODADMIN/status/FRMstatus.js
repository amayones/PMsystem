var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODADMIN.status.FRMstatus", {
  extend: "Ext.window.Window",
  alias: "widget.FRMstatus",
  reference: "FRMstatus",
  modal: true,
  title: "Input Status",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.4,
  maxHeight: mainpanel.getHeight() * 0.85,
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
          margin: "10 15 10 10",
          defaults: { margin: "0 0 10 0", labelWidth: 100, labelAlign: "left" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "KODE" },
            { xtype: "textfield", fieldLabel: "NAMA STATUS", name: "NAMA_STATUS", fieldCls: "fieldinput", anchor: "100%" },
            {
              xtype: "combobox",
              fieldLabel: "ACTIVE",
              name: "ISACTIVE",
              fieldCls: "fieldinput",
              queryMode: "local",
              displayField: "text",
              valueField: "value",
              editable: false,
              anchor: "100%",
              value: "YES",
              store: {
                fields: ["value", "text"],
                data: [
                  { value: "YES", text: "Yes" },
                  { value: "NO", text: "No" },
                ],
              },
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
              var FRMstatus = btn.up("FRMstatus");
              FRMstatus.handler_btsave_click(btn);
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
              var FRMstatus = btn.up("FRMstatus");
              FRMstatus.handler_btdelete_click(btn);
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
      var FRMstatus = btn.up("FRMstatus");
      var FRM = FRMstatus.query("form")[0];

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_STATUS)) {
        COMP.TipToast.msgbox("Error", "Input Nama Status lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.ISACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Active lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMstatus = btn.up("FRMstatus");
      var status = FRMstatus.status;
      var GRIDstatus = status.query("grid[pid=GRIDstatus]")[0];

      var vdt = FRMstatus.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMstatus.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;
          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "status/status", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMstatus.close();
              GRIDstatus.getStore().reload();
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
      var FRMstatus = btn.up("FRMstatus");
      var status = FRMstatus.status;
      var GRIDstatus = status.query("grid[pid=GRIDstatus]")[0];

      var FRM = FRMstatus.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data status ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "status/status", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMstatus.close();
              GRIDstatus.getStore().reload();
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
