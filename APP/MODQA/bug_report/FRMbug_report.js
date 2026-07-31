var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODQA.bug_report.FRMbug_report", {
  extend: "Ext.window.Window",
  alias: "widget.FRMbug_report",
  reference: "FRMbug_report",
  modal: true,
  title: "Bug Report",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.9,
  height: mainpanel.getHeight() * 0.9,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      flex: 0,
      scrollable: false,
      fieldDefaults: { labelAlign: "left", labelWidth: 90 },
      items: [
        {
          xtype: "container",
          layout: { type: "vbox", align: "stretch" },
          margin: "8 8 4 8",
          defaults: { margin: "0 0 6 0" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "TASKID" },
            { xtype: "hiddenfield", name: "REPORTERID" },
            { xtype: "hiddenfield", name: "PRIORITYID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, width: 180 },
                { xtype: "textfield", fieldLabel: "Task No", name: "TASKNO", fieldCls: "fieldlock", readOnly: true, width: 180 },
                { xtype: "textfield", fieldLabel: "Task Name", name: "TASKNAME", fieldCls: "fieldlock", readOnly: true, width: 300 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                {
                  xtype: "datefield",
                  fieldLabel: "Bug Date",
                  name: "BUGDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 200,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var targetField = form.getForm().findField("TARGETDATE");
                        if (targetField) targetField.setMinValue(newVal);
                        var actualField = form.getForm().findField("ACTUALDATE");
                        if (actualField) actualField.setMinValue(newVal);
                      }
                    },
                  },
                },
                { xtype: "textfield", fieldLabel: "Title", name: "TITLE", fieldCls: "fieldinput", flex: 1 },
                { xtype: "textfield", fieldLabel: "Reporter", name: "NAMA_REPORTER", fieldCls: "fieldlock", readOnly: true, width: 180 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Priority", name: "NAMA_PRIORITY", fieldCls: "fieldlock", readOnly: true, width: 160 },
                {
                  xtype: "combobox",
                  fieldLabel: "Severity",
                  name: "SEVERITY",
                  fieldCls: "fieldinput",
                  width: 160,
                  store: ["Critical", "High", "Medium", "Low"],
                  editable: false,
                  value: "Medium",
                },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                {
                  xtype: "datefield",
                  fieldLabel: "Target Date",
                  name: "TARGETDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 200,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var bugField = form.getForm().findField("BUGDATE");
                        if (bugField) bugField.setMaxValue(newVal);
                      }
                    },
                  },
                },
                {
                  xtype: "datefield",
                  fieldLabel: "Actual Date",
                  name: "ACTUALDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 200,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var bugField = form.getForm().findField("BUGDATE");
                        if (bugField) bugField.setMaxValue(newVal);
                      }
                    },
                  },
                },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", fieldCls: "fieldinput", flex: 1, rows: 2 },
                { xtype: "textareafield", fieldLabel: "Resolution", name: "RESOLUTION", fieldCls: "fieldinput", flex: 1, rows: 2 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textfield", fieldLabel: "Remark", name: "REMARK", fieldCls: "fieldinput", flex: 1 }],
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
          flex: 3,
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
                  url: vconfig.service_api + "bug_report/bug_report",
                  extraParams: { method: "read_task" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 140 },
                  { header: "ACTIVITY", dataIndex: "ACTIVITY", flex: 1 },
                  { header: "TASK NAME", dataIndex: "TASKNAME", width: 180 },
                  { header: "STATUS", dataIndex: "NAMA_STATUS", width: 100 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMbug_report = grid.up("FRMbug_report");
                    var FRM = FRMbug_report.query("form")[0];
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

        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Reporter",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_reporter",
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
                  url: vconfig.service_api + "bug_report/bug_report",
                  extraParams: { method: "read_employee" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "NIK", dataIndex: "NIK", width: 90 },
                  { header: "REPORTER", dataIndex: "NAMA_EMPLOYEE", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMbug_report = grid.up("FRMbug_report");
                    var FRM = FRMbug_report.query("form")[0];
                    FRM.getForm().findField("REPORTERID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_REPORTER").setValue(record.get("NAMA_EMPLOYEE"));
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
          title: "Pilih Priority",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_priority",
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
                  url: vconfig.service_api + "bug_report/bug_report",
                  extraParams: { method: "read_priority" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMbug_report = grid.up("FRMbug_report");
                    var FRM = FRMbug_report.query("form")[0];
                    FRM.getForm().findField("PRIORITYID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_PRIORITY").setValue(record.get("NAMA_PRIORITY"));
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
                  url: vconfig.service_api + "bug_report/bug_report",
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
                    var FRMbug_report = grid.up("FRMbug_report");
                    var FRM = FRMbug_report.query("form")[0];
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
              btn.up("FRMbug_report").handler_btsave_click(btn);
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
              btn.up("FRMbug_report").handler_btdelete_click(btn);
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
      var FRMbug_report = btn.up("FRMbug_report");
      var FRM = FRMbug_report.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.BUGDATE)) {
        COMP.TipToast.msgbox("Error", "Bug Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TITLE)) {
        COMP.TipToast.msgbox("Error", "Title wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.REPORTERID)) {
        COMP.TipToast.msgbox("Error", "Reporter wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PRIORITYID)) {
        COMP.TipToast.msgbox("Error", "Priority wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.SEVERITY)) {
        COMP.TipToast.msgbox("Error", "Severity wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TARGETDATE)) {
        COMP.TipToast.msgbox("Error", "Target Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Description wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.RESOLUTION)) {
        COMP.TipToast.msgbox("Error", "Resolution wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.REMARK)) {
        COMP.TipToast.msgbox("Error", "Remark wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (!Ext.isEmpty(dtval.TARGETDATE) && !Ext.isEmpty(dtval.BUGDATE)) {
        if (new Date(dtval.TARGETDATE) < new Date(dtval.BUGDATE)) {
          COMP.TipToast.msgbox("Error", "Target Date tidak boleh lebih kecil dari Bug Date.", { cls: "danger", delay: 2000 });
          return false;
        }
      }

      if (!Ext.isEmpty(dtval.ACTUALDATE) && !Ext.isEmpty(dtval.BUGDATE)) {
        if (new Date(dtval.ACTUALDATE) < new Date(dtval.BUGDATE)) {
          COMP.TipToast.msgbox("Error", "Actual Date tidak boleh lebih kecil dari Bug Date.", { cls: "danger", delay: 2000 });
          return false;
        }
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMbug_report = btn.up("FRMbug_report");
      var bug_report = FRMbug_report.bug_report;
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];

      var vdt = FRMbug_report.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMbug_report.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "bug_report/bug_report", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMbug_report.close();
              GRIDbug_report.getStore().reload();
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
      var FRMbug_report = btn.up("FRMbug_report");
      var bug_report = FRMbug_report.bug_report;
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];

      var FRM = FRMbug_report.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Bug Report ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });
          var hasil = COMP.run.getservice(vconfig.service_api + "bug_report/bug_report", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMbug_report.close();
              GRIDbug_report.getStore().reload();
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

      var gridReporter = me.query("grid[pid=GRIDsel_reporter]")[0];
      var storeReporter = gridReporter.getStore();
      var doHighlightReporter = function () {
        var idx = storeReporter.findExact("ID", vheader.REPORTERID);
        if (idx !== -1) {
          gridReporter.getSelectionModel().select(idx);
          gridReporter.getView().focusRow(idx);
        }
      };
      if (storeReporter.isLoaded()) {
        doHighlightReporter();
      } else {
        storeReporter.on("load", doHighlightReporter, me, { single: true });
      }

      var gridPriority = me.query("grid[pid=GRIDsel_priority]")[0];
      var storePriority = gridPriority.getStore();
      var doHighlightPriority = function () {
        var idx = storePriority.findExact("ID", vheader.PRIORITYID);
        if (idx !== -1) {
          gridPriority.getSelectionModel().select(idx);
          gridPriority.getView().focusRow(idx);
        }
      };
      if (storePriority.isLoaded()) {
        doHighlightPriority();
      } else {
        storePriority.on("load", doHighlightPriority, me, { single: true });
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
