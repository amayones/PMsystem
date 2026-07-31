var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.issue_tracking.FRMissue_tracking", {
  extend: "Ext.window.Window",
  alias: "widget.FRMissue_tracking",
  reference: "FRMissue_tracking",
  modal: true,
  title: "Issue Tracking",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.75,
  height: mainpanel.getHeight() * 0.75,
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
          margin: "10 10 5 10",
          defaults: { margin: "0 0 8 0" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "PROJECTSCHEDULEID" },
            { xtype: "hiddenfield", name: "PROJECTID" },
            { xtype: "hiddenfield", name: "PRIORITYID" },
            { xtype: "hiddenfield", name: "PROJECTASSIGNMENTID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, width: 220 },
                { xtype: "textfield", fieldLabel: "Activity", name: "ACTIVITY", fieldCls: "fieldlock", readOnly: true, width: 250 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Issue No", name: "ISSUENO", fieldCls: "fieldinput", width: 200 },
                {
                  xtype: "datefield",
                  fieldLabel: "Issue Date",
                  name: "ISSUEDATE",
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
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Priority", name: "NAMA_PRIORITY", fieldCls: "fieldlock", readOnly: true, width: 180 },
                {
                  xtype: "combobox",
                  fieldLabel: "Severity",
                  name: "SEVERITY",
                  fieldCls: "fieldinput",
                  width: 180,
                  store: ["Low", "Medium", "High", "Critical"],
                  editable: false,
                  forceSelection: true,
                },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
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
                        var issueField = form.getForm().findField("ISSUEDATE");
                        if (issueField) issueField.setMaxValue(newVal);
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
                        var issueField = form.getForm().findField("ISSUEDATE");
                        if (issueField) issueField.setMaxValue(newVal);
                      }
                    },
                  },
                },
                { xtype: "textfield", fieldLabel: "Remark", name: "REMARK", fieldCls: "fieldinput", flex: 1 },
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
          title: "Pilih Schedule",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_schedule",
              flex: 1,
              emptyText: "No data",
              scrollable: "y",
              selModel: { selType: "rowmodel", mode: "SINGLE" },
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "issue_tracking/issue_tracking",
                  extraParams: { method: "read_schedule" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", flex: 1 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", flex: 1 },
                  { header: "ACTIVITY", dataIndex: "ACTIVITY", flex: 1 },
                  { header: "PROGRESS (%)", dataIndex: "CURRENT_PROGRESS", width: 100 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMissue_tracking = grid.up("FRMissue_tracking");
                    var FRM = FRMissue_tracking.query("form")[0];
                    FRM.getForm().findField("PROJECTSCHEDULEID").setValue(record.get("ID"));
                    FRM.getForm().findField("PROJECTID").setValue(record.get("PROJECTID"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("NAMA_MILESTONE").setValue(record.get("NAMA_MILESTONE"));
                    FRM.getForm().findField("ACTIVITY").setValue(record.get("ACTIVITY"));

                    var PROJECTID = record.get("PROJECTID");

                    FRM.getForm().findField("PROJECTASSIGNMENTID").setValue("");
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
              scrollable: "y",
              selModel: { selType: "rowmodel", mode: "SINGLE" },
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "issue_tracking/issue_tracking",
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
                    var FRMissue_tracking = grid.up("FRMissue_tracking");
                    var FRM = FRMissue_tracking.query("form")[0];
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
              scrollable: "y",
              selModel: { selType: "rowmodel", mode: "SINGLE" },
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "issue_tracking/issue_tracking",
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
                    var FRMissue_tracking = grid.up("FRMissue_tracking");
                    var FRM = FRMissue_tracking.query("form")[0];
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
              btn.up("FRMissue_tracking").handler_btsave_click(btn);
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
              btn.up("FRMissue_tracking").handler_btdelete_click(btn);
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
      var FRMissue_tracking = btn.up("FRMissue_tracking");
      var FRM = FRMissue_tracking.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROJECTSCHEDULEID)) {
        COMP.TipToast.msgbox("Error", "Schedule wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ISSUENO)) {
        COMP.TipToast.msgbox("Error", "Issue Number wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ISSUEDATE)) {
        COMP.TipToast.msgbox("Error", "Issue Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TITLE)) {
        COMP.TipToast.msgbox("Error", "Issue Title wajib diisi.", { cls: "danger", delay: 2000 });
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

      if (!Ext.isEmpty(dtval.TARGETDATE) && !Ext.isEmpty(dtval.ISSUEDATE)) {
        if (new Date(dtval.TARGETDATE) < new Date(dtval.ISSUEDATE)) {
          COMP.TipToast.msgbox("Error", "Target Date tidak boleh lebih kecil dari Issue Date.", { cls: "danger", delay: 2000 });
          return false;
        }
      }

      if (!Ext.isEmpty(dtval.ACTUALDATE) && !Ext.isEmpty(dtval.ISSUEDATE)) {
        var dActual = new Date(dtval.ACTUALDATE);
        var dIssue = new Date(dtval.ISSUEDATE);
        if (dActual < dIssue) {
          COMP.TipToast.msgbox("Error", "Actual Resolution Date tidak boleh lebih kecil dari Issue Date.", { cls: "danger", delay: 2000 });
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
      var FRMissue_tracking = btn.up("FRMissue_tracking");
      var issue_tracking = FRMissue_tracking.issue_tracking;
      var GRIDissue_tracking = issue_tracking.query("grid[pid=GRIDissue_tracking]")[0];

      var vdt = FRMissue_tracking.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMissue_tracking.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "issue_tracking/issue_tracking", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMissue_tracking.close();
              GRIDissue_tracking.getStore().reload();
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
      var FRMissue_tracking = btn.up("FRMissue_tracking");
      var issue_tracking = FRMissue_tracking.issue_tracking;
      var GRIDissue_tracking = issue_tracking.query("grid[pid=GRIDissue_tracking]")[0];

      var FRM = FRMissue_tracking.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Issue ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "issue_tracking/issue_tracking", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMissue_tracking.close();
              GRIDissue_tracking.getStore().reload();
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

      var gridSchedule = me.query("grid[pid=GRIDsel_schedule]")[0];
      var storeSchedule = gridSchedule.getStore();
      var doHighlightSchedule = function () {
        var idx = storeSchedule.findExact("ID", vheader.PROJECTSCHEDULEID);
        if (idx !== -1) {
          gridSchedule.getSelectionModel().select(idx);
          gridSchedule.getView().focusRow(idx);
        }
      };
      if (storeSchedule.isLoaded()) {
        doHighlightSchedule();
      } else {
        storeSchedule.on("load", doHighlightSchedule, me, { single: true });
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
