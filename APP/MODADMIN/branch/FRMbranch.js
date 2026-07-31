var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODADMIN.branch.FRMbranch", {
  extend: "Ext.window.Window",
  alias: "widget.FRMbranch",
  reference: "FRMbranch",
  modal: true,
  title: "Input Branch",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.6,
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
            {
              xtype: "combobox",
              fieldLabel: "Company",
              name: "KODE_COMPANY",
              fieldCls: "fieldinput",
              displayField: "NAMA_COMPANY",
              valueField: "KODE",
              queryMode: "remote",
              minChars: 0,
              triggerAction: "all",
              editable: true,
              anchor: "100%",
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "branch/branch",
                  extraParams: { method: "read_company" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
            },
            { xtype: "textfield", fieldLabel: "Nama Branch", name: "NAMA_BRANCH", fieldCls: "fieldinput", anchor: "100%" },
            { xtype: "textarea", fieldLabel: "Alamat", name: "ALAMAT", fieldCls: "fieldinput", anchor: "100%", height: 70 },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 10 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Kota", name: "KOTA", fieldCls: "fieldinput", labelWidth: 100, flex: 1 },
                { xtype: "textfield", fieldLabel: "Provinsi", name: "PROVINSI", fieldCls: "fieldinput", labelWidth: 70, flex: 1 },
                { xtype: "textfield", fieldLabel: "Kode Pos", name: "KODEPOS", fieldCls: "fieldinput", labelWidth: 70, width: 150, margin: "0 0 0 0", maskRe: /[0-9]/, stripCharsRe: /[^0-9]/g },
              ],
            },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 10 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Phone", name: "PHONE", fieldCls: "fieldinput", labelWidth: 100, flex: 1, maskRe: /[0-9]/, stripCharsRe: /[^0-9]/g },
                { xtype: "textfield", fieldLabel: "Email", name: "EMAIL", fieldCls: "fieldinput", labelWidth: 70, flex: 1, margin: "0 0 0 0" },
              ],
            },
            {
              xtype: "combobox",
              fieldLabel: "Status Aktif",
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
                  { value: "YES", text: "YES" },
                  { value: "NO", text: "NO" },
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
              var FRMbranch = btn.up("FRMbranch");
              FRMbranch.handler_btsave_click(btn);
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
              var FRMbranch = btn.up("FRMbranch");
              FRMbranch.handler_btdelete_click(btn);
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
      var FRMbranch = btn.up("FRMbranch");
      var FRM = FRMbranch.query("form")[0];

      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.KODE_COMPANY)) {
        COMP.TipToast.msgbox("Error", "Pilih Company lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.NAMA_BRANCH)) {
        COMP.TipToast.msgbox("Error", "Input Nama Branch lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.ALAMAT)) {
        COMP.TipToast.msgbox("Error", "Input Alamat lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KOTA)) {
        COMP.TipToast.msgbox("Error", "Input Kota lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.PROVINSI)) {
        COMP.TipToast.msgbox("Error", "Input Provinsi lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KODEPOS)) {
        COMP.TipToast.msgbox("Error", "Input Kode Pos lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (/[^0-9]/.test(dtval.KODEPOS)) {
        COMP.TipToast.msgbox("Error", "Kode Pos hanya boleh angka", { cls: "danger", delay: 2000 });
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

      if (Ext.isEmpty(dtval.ISACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Aktif lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMbranch = btn.up("FRMbranch");
      var branch = FRMbranch.branch;
      var GRIDbranch = branch.query("grid[pid=GRIDbranch]")[0];

      var vdt = FRMbranch.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMbranch.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;
          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "branch/branch", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMbranch.close();
              GRIDbranch.getStore().reload();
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
      var FRMbranch = btn.up("FRMbranch");
      var branch = FRMbranch.branch;
      var GRIDbranch = branch.query("grid[pid=GRIDbranch]")[0];

      var FRM = FRMbranch.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Branch ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "branch/branch", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });

              FRMbranch.close();
              GRIDbranch.getStore().reload();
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
