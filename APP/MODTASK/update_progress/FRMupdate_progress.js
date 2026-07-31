var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODTASK.update_progress.FRMupdate_progress", {
  extend: "Ext.window.Window",
  alias: "widget.FRMupdate_progress",
  reference: "FRMupdate_progress",
  modal: true,
  title: "Update Progress",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.75,
  height: mainpanel.getHeight() * 0.75,
  minWidth: 700,
  minHeight: 480,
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
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, labelWidth: 70, width: 220 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                { xtype: "textfield", fieldLabel: "Task No", name: "TASKNO", fieldCls: "fieldlock", readOnly: true, width: 220 },
                { xtype: "textfield", fieldLabel: "Task Name", name: "TASKNAME", fieldCls: "fieldlock", readOnly: true, labelWidth: 70, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [
                {
                  xtype: "datefield",
                  fieldLabel: "Log Date",
                  name: "LOGDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  submitFormat: "Y-m-d",
                  allowBlank: false,
                  width: 200,
                },
                {
                  xtype: "numberfield",
                  fieldLabel: "Progress (%)",
                  name: "PROGRESS",
                  fieldCls: "fieldinput",
                  minValue: 0,
                  maxValue: 100,
                  value: 0,
                  allowDecimals: false,
                  allowExponential: false,
                  labelWidth: 90,
                  width: 180,
                },
                {
                  xtype: "textfield",
                  fieldLabel: "Status",
                  name: "NAMA_STATUS",
                  fieldCls: "fieldlock",
                  readOnly: true,
                  labelWidth: 60,
                  flex: 1,
                },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 80, labelAlign: "right" },
              items: [{ xtype: "textareafield", fieldLabel: "Notes", name: "NOTES", fieldCls: "fieldinput", flex: 1, rows: 2 }],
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
          flex: 2,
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
                  url: vconfig.service_api + "update_progress/update_progress",
                  extraParams: { method: "read_task" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "TASK NO", dataIndex: "TASKNO", width: 130 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", flex: 1 },
                  { header: "TASK NAME", dataIndex: "TASKNAME", width: 200 },
                  { header: "PROGRESS (%)", dataIndex: "CURRENT_PROGRESS", width: 100 },
                  { header: "STATUS", dataIndex: "CURRENT_STATUS", width: 120 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMupdate_progress = grid.up("FRMupdate_progress");
                    var FRM = FRMupdate_progress.query("form")[0];
                    FRM.getForm().findField("TASKID").setValue(record.get("ID"));
                    FRM.getForm().findField("TASKNO").setValue(record.get("TASKNO"));
                    FRM.getForm().findField("TASKNAME").setValue(record.get("TASKNAME"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("NAMA_MILESTONE").setValue(record.get("NAMA_MILESTONE"));
                    FRM.getForm().findField("PROGRESS").setValue(record.get("CURRENT_PROGRESS"));
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            },
          ],
        },

        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Status",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_status",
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
                  url: vconfig.service_api + "update_progress/update_progress",
                  extraParams: { method: "read_status" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "STATUS", dataIndex: "NAMA_STATUS", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMupdate_progress = grid.up("FRMupdate_progress");
                    var FRM = FRMupdate_progress.query("form")[0];
                    FRM.getForm().findField("STATUSID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_STATUS").setValue(record.get("NAMA_STATUS"));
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
              btn.up("FRMupdate_progress").handler_btsave_click(btn);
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
      var FRMupdate_progress = btn.up("FRMupdate_progress");
      var FRM = FRMupdate_progress.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.LOGDATE)) {
        COMP.TipToast.msgbox("Error", "Log Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.NOTES)) {
        COMP.TipToast.msgbox("Error", "Notes wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      var progress = parseInt(dtval.PROGRESS, 10);
      if (isNaN(progress) || progress < 0 || progress > 100) {
        COMP.TipToast.msgbox("Error", "Progress harus di antara 0 - 100.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMupdate_progress = btn.up("FRMupdate_progress");
      var update_progress = FRMupdate_progress.update_progress;
      var GRIDupdate_progress = update_progress.query("grid[pid=GRIDupdate_progress]")[0];

      var vdt = FRMupdate_progress.validasi_save(btn);
      if (vdt === false) return;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Konfirmasi Update Progress Task ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_update",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "update_progress/update_progress", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMupdate_progress.close();
              GRIDupdate_progress.getStore().loadPage(1);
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

      var gridStatus = me.query("grid[pid=GRIDsel_status]")[0];
      var storeStatus = gridStatus.getStore();
      var doHighlightStatus = function () {
        var idx = storeStatus.findExact("ID", vheader.STATUSID);
        if (idx !== -1) {
          gridStatus.getSelectionModel().select(idx);
          gridStatus.getView().focusRow(idx);
        }
      };
      if (storeStatus.isLoaded()) {
        doHighlightStatus();
      } else {
        storeStatus.on("load", doHighlightStatus, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
