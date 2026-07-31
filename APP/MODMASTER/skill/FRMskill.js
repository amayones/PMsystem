var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODMASTER.skill.FRMskill", {
  extend: "Ext.window.Window",
  alias: "widget.FRMskill",
  reference: "FRMskill",
  modal: true,
  title: "Input Skill",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.38,
  height: mainpanel.getHeight() * 0.22,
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
          flex: 1,
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "KODE" },
            {
              xtype: "container",
              layout: { type: "table", columns: 4 },
              defaults: { labelAlign: "left", labelPad: 10, margin: "0 10 10 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Nama Skill", name: "NAMA_SKILL", fieldCls: "fieldinput", allowBlank: false, labelWidth: 120, width: 510, colspan: 4, margin: "0 0 10 0" },
                {
                  xtype: "combo",
                  fieldLabel: "Kategori",
                  name: "KATEGORI",
                  fieldCls: "fieldinput",
                  editable: false,
                  queryMode: "local",
                  displayField: "text",
                  valueField: "value",
                  labelWidth: 120,
                  width: 300,
                  colspan: 2,
                  store: [
                    { value: "Technical", text: "Technical" },
                    { value: "Soft Skill", text: "Soft Skill" },
                    { value: "Management", text: "Management" },
                    { value: "Other", text: "Other" },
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
                  value: "YES",
                  labelWidth: 90,
                  width: 200,
                  colspan: 2,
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
              var FRMskill = btn.up("FRMskill");
              FRMskill.handler_btsave_click(btn);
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
              var FRMskill = btn.up("FRMskill");
              FRMskill.handler_btdelete_click(btn);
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
      var FRMskill = btn.up("FRMskill");
      var FRM = FRMskill.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_SKILL)) {
        COMP.TipToast.msgbox("Error", "Input Nama Skill lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KATEGORI)) {
        COMP.TipToast.msgbox("Error", "Pilih Kategori lebih dulu", { cls: "danger", delay: 2000 });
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
      var FRMskill = btn.up("FRMskill");
      var skill = FRMskill.skill;
      var GRIDskill = skill.query("grid[pid=GRIDskill]")[0];

      var vdt = FRMskill.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMskill.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;
          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "skill/skill", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMskill.close();
              GRIDskill.getStore().reload();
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
      var FRMskill = btn.up("FRMskill");
      var skill = FRMskill.skill;
      var GRIDskill = skill.query("grid[pid=GRIDskill]")[0];

      var FRM = FRMskill.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Skill ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "skill/skill", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMskill.close();
              GRIDskill.getStore().reload();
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
