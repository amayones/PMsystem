var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.project_schedule.FRMproject_schedule", {
  extend: "Ext.window.Window",
  alias: "widget.FRMproject_schedule",
  reference: "FRMproject_schedule",
  modal: true,
  title: "Project Schedule",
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
      items: [
        {
          xtype: "container",
          layout: { type: "vbox", align: "stretch" },
          margin: "10 10 5 10",
          defaults: { margin: "0 0 8 0" },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            { xtype: "hiddenfield", name: "PROJECTID" },
            { xtype: "hiddenfield", name: "MILESTONEID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project Code", name: "KODE_PROJECT", fieldCls: "fieldlock", readOnly: true, width: 200 },
                { xtype: "textfield", fieldLabel: "Project Name", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, width: 280 },
                { xtype: "textfield", fieldLabel: "Activity", name: "ACTIVITY", fieldCls: "fieldinput", flex: 1 },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, width: 180 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                {
                  xtype: "datefield",
                  fieldLabel: "Planned Start",
                  name: "PLANNEDSTARTDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 210,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var endField = form.getForm().findField("PLANNEDENDDATE");
                        if (endField) {
                          endField.setMinValue(newVal);
                        }
                      }
                    },
                  },
                },
                {
                  xtype: "datefield",
                  fieldLabel: "Planned End",
                  name: "PLANNEDENDDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 210,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var startField = form.getForm().findField("PLANNEDSTARTDATE");
                        if (startField) {
                          startField.setMaxValue(newVal);
                        }
                      }
                    },
                  },
                },
                {
                  xtype: "datefield",
                  fieldLabel: "Actual Start",
                  name: "ACTUALSTARTDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 210,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var endField = form.getForm().findField("ACTUALENDDATE");
                        if (endField) {
                          endField.setMinValue(newVal);
                        }
                      }
                    },
                  },
                },
                {
                  xtype: "datefield",
                  fieldLabel: "Actual End",
                  name: "ACTUALENDDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 210,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var startField = form.getForm().findField("ACTUALSTARTDATE");
                        if (startField) {
                          startField.setMaxValue(newVal);
                        }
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
      defaults: { margin: "0 0 0 0" },
      items: [
        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Project",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_project",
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
                  url: vconfig.service_api + "project_schedule/project_schedule",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "KODE", dataIndex: "KODE", width: 100 },
                  { header: "PROJECT NAME", dataIndex: "NAMA_PROJECT", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMproject_schedule = grid.up("FRMproject_schedule");
                    var FRM = FRMproject_schedule.query("form")[0];
                    FRM.getForm().findField("PROJECTID").setValue(record.get("ID"));
                    FRM.getForm().findField("KODE_PROJECT").setValue(record.get("KODE"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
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
          title: "Pilih Milestone",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_milestone",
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
                  url: vconfig.service_api + "project_schedule/project_schedule",
                  extraParams: { method: "read_milestone" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", flex: 1 },
                  { header: "URUTAN", dataIndex: "URUTAN", width: 70 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMproject_schedule = grid.up("FRMproject_schedule");
                    var FRM = FRMproject_schedule.query("form")[0];
                    FRM.getForm().findField("MILESTONEID").setValue(record.get("ID"));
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
                  url: vconfig.service_api + "project_schedule/project_schedule",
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
                    var FRMproject_schedule = grid.up("FRMproject_schedule");
                    var FRM = FRMproject_schedule.query("form")[0];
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
              btn.up("FRMproject_schedule").handler_btsave_click(btn);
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
              btn.up("FRMproject_schedule").handler_btdelete_click(btn);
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
      var FRMproject_schedule = btn.up("FRMproject_schedule");
      var FRM = FRMproject_schedule.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROJECTID)) {
        COMP.TipToast.msgbox("Error", "Project wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.MILESTONEID)) {
        COMP.TipToast.msgbox("Error", "Milestone wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ACTIVITY)) {
        COMP.TipToast.msgbox("Error", "Activity wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PLANNEDSTARTDATE)) {
        COMP.TipToast.msgbox("Error", "Planned Start Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PLANNEDENDDATE)) {
        COMP.TipToast.msgbox("Error", "Planned End Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (new Date(dtval.PLANNEDENDDATE) < new Date(dtval.PLANNEDSTARTDATE)) {
        COMP.TipToast.msgbox("Error", "Planned End Date tidak boleh lebih kecil dari Planned Start Date.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (!Ext.isEmpty(dtval.ACTUALSTARTDATE) && !Ext.isEmpty(dtval.ACTUALENDDATE)) {
        if (new Date(dtval.ACTUALENDDATE) < new Date(dtval.ACTUALSTARTDATE)) {
          COMP.TipToast.msgbox("Error", "Actual End Date tidak boleh lebih kecil dari Actual Start Date.", { cls: "danger", delay: 2000 });
          return false;
        }
      }

      if (Ext.isEmpty(dtval.ACTUALSTARTDATE)) {
        dtval.ACTUALSTARTDATE = null;
      }
      if (Ext.isEmpty(dtval.ACTUALENDDATE)) {
        dtval.ACTUALENDDATE = null;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMproject_schedule = btn.up("FRMproject_schedule");
      var project_schedule = FRMproject_schedule.project_schedule;
      var GRIDproject_schedule = project_schedule.query("grid[pid=GRIDproject_schedule]")[0];

      var vdt = FRMproject_schedule.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMproject_schedule.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_schedule/project_schedule", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_schedule.close();
              GRIDproject_schedule.getStore().reload();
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
      var FRMproject_schedule = btn.up("FRMproject_schedule");
      var project_schedule = FRMproject_schedule.project_schedule;
      var GRIDproject_schedule = project_schedule.query("grid[pid=GRIDproject_schedule]")[0];

      var FRM = FRMproject_schedule.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Schedule ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_schedule/project_schedule", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_schedule.close();
              GRIDproject_schedule.getStore().reload();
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

      var gridProject = me.query("grid[pid=GRIDsel_project]")[0];
      var storeProject = gridProject.getStore();
      var doHighlightProject = function () {
        var idx = storeProject.findExact("ID", vheader.PROJECTID);
        if (idx !== -1) {
          gridProject.getSelectionModel().select(idx);
          gridProject.getView().focusRow(idx);
        }
      };
      if (storeProject.isLoaded()) {
        doHighlightProject();
      } else {
        storeProject.on("load", doHighlightProject, me, { single: true });
      }

      var gridMilestone = me.query("grid[pid=GRIDsel_milestone]")[0];
      var storeMilestone = gridMilestone.getStore();
      var doHighlightMilestone = function () {
        var idx = storeMilestone.findExact("ID", vheader.MILESTONEID);
        if (idx !== -1) {
          gridMilestone.getSelectionModel().select(idx);
          gridMilestone.getView().focusRow(idx);
        }
      };
      if (storeMilestone.isLoaded()) {
        doHighlightMilestone();
      } else {
        storeMilestone.on("load", doHighlightMilestone, me, { single: true });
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
