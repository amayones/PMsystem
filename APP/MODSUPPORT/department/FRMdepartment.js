var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODSUPPORT.department.FRMdepartment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMdepartment",
  reference: "FRMdepartment",
  modal: true,
  title: "Input Department",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.25,
  height: mainpanel.getHeight() * 0.25,
  //y: -110,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "vbox", align: "stretch" },
      flex: 1,
      items: [
        {
          xtype: "container",
          layout: { type: "hbox", align: "stretch" },
          margin: "10 10 10 10",
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: { type: "vbox", align: "stretch" },
              defaults: {
                margin: "0 0 8 0",
              },
              flex: 1,
              items: [
                { xtype: "hiddenfield", name: "ID" },
                { xtype: "hiddenfield", name: "KODE" },
                {
                  xtype: "container",
                  layout: { type: "hbox", align: "stretch" },
                  defaults: {
                    margin: "0 5 0 0",
                  },
                  items: [
                    {
                      xtype: "textfield",
                      fieldLabel: "KODE DIVISI",
                      name: "KODE_DIVISI",
                      fieldCls: "fieldinput",
                      flex: 1,
                      listeners: {
                        change: function (field, value) {
                          field.setValue((value || "").toUpperCase());
                        },
                      },
                    },
                  ],
                },
                { xtype: "textfield", fieldLabel: "NAMA DEPARTMENT", name: "NAMA_DEPARTMENT", fieldCls: "fieldinput" },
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
              var FRMdepartment = btn.up("FRMdepartment");
              FRMdepartment.handler_btsave_click(btn);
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
              var FRMdepartment = btn.up("FRMdepartment");
              FRMdepartment.handler_btdelete_click(btn);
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
      var FRMdepartment = btn.up("FRMdepartment");
      var FRM = FRMdepartment.query("form")[0];
      var isEdit = FRMdepartment.isEdit === true;

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_DEPARTMENT)) {
        COMP.TipToast.msgbox("Error", "Input Nama Department lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KODE_DIVISI)) {
        COMP.TipToast.msgbox("Error", "Input Kode Divisi lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMdepartment = btn.up("FRMdepartment");
      var department = FRMdepartment.department;
      var GRIDdepartment = department.query("grid[pid=GRIDdepartment]")[0];

      var vdt = FRMdepartment.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMdepartment.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;
          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "department/department", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMdepartment.close();
              GRIDdepartment.getStore().reload();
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
      var FRMdepartment = btn.up("FRMdepartment");
      var department = FRMdepartment.department;
      var GRIDdepartment = department.query("grid[pid=GRIDdepartment]")[0];

      var FRM = FRMdepartment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data department ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "department/department", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMdepartment.close();
              GRIDdepartment.getStore().reload();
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
