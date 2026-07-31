var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODTASK.attachment.FRMattachment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMattachment",
  reference: "FRMattachment",
  modal: true,
  title: "Attachment",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.75,
  height: mainpanel.getHeight() * 0.75,
  minWidth: 650,
  minHeight: 450,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      flex: 0,
      scrollable: false,
      items: [
        {
          xtype: "container",
          layout: { type: "vbox", align: "stretch" },
          margin: "8 10 4 10",
          defaults: { margin: "0 0 6 0" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "TASKID" },

            // ---- Baris 1: Project | Milestone (readonly - dipilih dari grid task) ----
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, labelWidth: 70, width: 220 },
              ],
            },

            // ---- Baris 2: Task No | Task Name (readonly - dipilih dari grid task) ----
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                { xtype: "textfield", fieldLabel: "Task No", name: "TASKNO", fieldCls: "fieldlock", readOnly: true, width: 160 },
                { xtype: "textfield", fieldLabel: "Task Name", name: "TASKNAME", fieldCls: "fieldlock", readOnly: true, labelWidth: 70, flex: 1 },
              ],
            },

            // ---- Baris 3: File Name | File Path (input) ----
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                { xtype: "textfield", fieldLabel: "File Name", name: "FILENAME", fieldCls: "fieldinput", allowBlank: false, flex: 1 },
                { xtype: "textfield", fieldLabel: "File Path", name: "FILEPATH", fieldCls: "fieldinput", labelWidth: 70, flex: 1 },
              ],
            },

            // ---- Baris 4: Description (input) ----
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [{ xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", fieldCls: "fieldinput", flex: 1, rows: 2 }],
            },
          ],
        },
      ],
    },

    {
      xtype: "container",
      flex: 1,
      layout: { type: "hbox", pack: "start", align: "stretch" },
      items: [
        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Task",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_task",
              flex: 1,
              emptyText: "No data",
              selModel: { selType: "rowmodel", mode: "SINGLE" },
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "attachment/attachment",
                  extraParams: { method: "read_task" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "TASK NO", dataIndex: "TASKNO", width: 130 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", flex: 1 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 150 },
                  { header: "TASK NAME", dataIndex: "TASKNAME", width: 200 },
                  { header: "PROGRESS (%)", dataIndex: "CURRENT_PROGRESS", width: 100 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMattachment = grid.up("FRMattachment");
                    var FRM = FRMattachment.query("form")[0];
                    FRM.getForm().findField("TASKID").setValue(record.get("ID"));
                    FRM.getForm().findField("TASKNO").setValue(record.get("TASKNO"));
                    FRM.getForm().findField("TASKNAME").setValue(record.get("TASKNAME"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("NAMA_MILESTONE").setValue(record.get("NAMA_MILESTONE"));
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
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
              btn.up("FRMattachment").handler_btsave_click(btn);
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
              btn.up("FRMattachment").handler_btdelete_click(btn);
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
  validasi_save: function (btn) {
    try {
      var FRMattachment = btn.up("FRMattachment");
      var FRM = FRMattachment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.FILENAME)) {
        COMP.TipToast.msgbox("Error", "File Name wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.FILEPATH)) {
        COMP.TipToast.msgbox("Error", "File Path wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Description wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMattachment = btn.up("FRMattachment");
      var attachment = FRMattachment.attachment;
      var GRIDattachment = attachment.query("grid[pid=GRIDattachment]")[0];

      var vdt = FRMattachment.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMattachment.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "attachment/attachment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMattachment.close();
              GRIDattachment.getStore().loadPage(1);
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
      var FRMattachment = btn.up("FRMattachment");
      var attachment = FRMattachment.attachment;
      var GRIDattachment = attachment.query("grid[pid=GRIDattachment]")[0];

      var FRM = FRMattachment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Attachment ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "attachment/attachment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMattachment.close();
              GRIDattachment.getStore().loadPage(1);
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

  highlight_selected: function (vheader) {
    try {
      var me = this;

      var gridTask = me.query("grid[pid=GRIDsel_task]")[0];
      var storeTask = gridTask.getStore();
      var doHighlightTask = function () {
        var idx = storeTask.findExact("ID", vheader.TASKID);
        if (idx !== -1) {
          gridTask.getSelectionModel().select(idx);
          gridTask.getView().focusRow(idx);
        }
      };
      if (storeTask.isLoaded()) {
        doHighlightTask();
      } else {
        storeTask.on("load", doHighlightTask, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
