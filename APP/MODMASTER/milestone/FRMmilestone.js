var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODMASTER.milestone.FRMmilestone", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmilestone",
  reference: "FRMmilestone",
  modal: true,
  title: "Input Milestone",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.45,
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
          defaults: { margin: "0 0 10 0", labelWidth: 110, labelAlign: "left" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "KODE" },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 10 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Nama Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldinput", labelWidth: 110, flex: 1, margin: "0 0 0 0" },
              ],
            },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 10 0 0" },
              items: [
                { xtype: "numberfield", fieldLabel: "Urutan", name: "URUTAN", fieldCls: "fieldinput", labelWidth: 110, width: 200, minValue: 1, allowDecimals: false, allowExponential: false },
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
                  labelWidth: 100,
                  flex: 1,
                  margin: "0 0 0 0",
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
            { xtype: "textareafield", fieldLabel: "Keterangan", name: "KETERANGAN", fieldCls: "fieldinput", anchor: "100%", rows: 3 },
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
              var FRMmilestone = btn.up("FRMmilestone");
              FRMmilestone.handler_btsave_click(btn);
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
              var FRMmilestone = btn.up("FRMmilestone");
              FRMmilestone.handler_btdelete_click(btn);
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
  // ====================================================
  // HANDLER AREA
  validasi_save: function (btn) {
    try {
      var FRMmilestone = btn.up("FRMmilestone");
      var FRM = FRMmilestone.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_MILESTONE)) {
        COMP.TipToast.msgbox("Error", "Input Nama Milestone lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.URUTAN)) {
        COMP.TipToast.msgbox("Error", "Input Urutan lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      var urutan = parseInt(dtval.URUTAN, 10);
      if (isNaN(urutan) || urutan < 1) {
        COMP.TipToast.msgbox("Error", "Urutan harus berupa angka bulat minimal 1.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.ISACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Aktif lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KETERANGAN)) {
        COMP.TipToast.msgbox("Error", "Input Keterangan lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMmilestone = btn.up("FRMmilestone");
      var milestone = FRMmilestone.milestone;
      var GRIDmilestone = milestone.query("grid[pid=GRIDmilestone]")[0];

      var vdt = FRMmilestone.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMmilestone.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "milestone/milestone", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMmilestone.close();
              GRIDmilestone.getStore().reload();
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
      var FRMmilestone = btn.up("FRMmilestone");
      var milestone = FRMmilestone.milestone;
      var GRIDmilestone = milestone.query("grid[pid=GRIDmilestone]")[0];

      var FRM = FRMmilestone.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Milestone ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "milestone/milestone", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMmilestone.close();
              GRIDmilestone.getStore().reload();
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