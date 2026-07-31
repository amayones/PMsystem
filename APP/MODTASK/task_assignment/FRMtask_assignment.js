var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODTASK.task_assignment.FRMtask_assignment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMtask_assignment",
  reference: "FRMtask_assignment",
  modal: true,
  title: "Task Assignment",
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
            { xtype: "hiddenfield", name: "TASKID" },
            { xtype: "hiddenfield", name: "EMPLOYEEID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, width: 220 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Task No", name: "TASKNO", fieldCls: "fieldlock", readOnly: true, width: 160 },
                { xtype: "textfield", fieldLabel: "Task Name", name: "TASKNAME", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Employee", name: "NAMA_EMPLOYEE", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Role", name: "ROLE", fieldCls: "fieldlock", readOnly: true, flex: 1 },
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
          flex: 2,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Task",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_task",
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
                  url: vconfig.service_api + "task_assignment/task_assignment",
                  extraParams: { method: "read_task" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 150 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 130 },
                  { header: "TASK NAME", dataIndex: "TASKNAME", width: 200 },
                  { header: "PROGRESS (%)", dataIndex: "CURRENT_PROGRESS", width: 100, align: "center" },
                  { header: "STATUS", dataIndex: "CURRENT_STATUS", width: 120 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMtask_assignment = grid.up("FRMtask_assignment");
                    var FRM = FRMtask_assignment.query("form")[0];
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
          title: "Pilih Employee",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_employee",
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
                  url: vconfig.service_api + "task_assignment/task_assignment",
                  extraParams: { method: "read_employee" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "NAMA", dataIndex: "NAMA_EMPLOYEE", flex: 1 },
                  { header: "NIK", dataIndex: "NIK", width: 100 },
                  { header: "JABATAN", dataIndex: "JABATAN", width: 150 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMtask_assignment = grid.up("FRMtask_assignment");
                    var FRM = FRMtask_assignment.query("form")[0];
                    FRM.getForm().findField("EMPLOYEEID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_EMPLOYEE").setValue(record.get("NAMA_EMPLOYEE"));
                    FRM.getForm().findField("ROLE").setValue(record.get("JABATAN"));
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
              btn.up("FRMtask_assignment").handler_btsave_click(btn);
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
              btn.up("FRMtask_assignment").handler_btdelete_click(btn);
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
      var FRMtask_assignment = btn.up("FRMtask_assignment");
      var FRM = FRMtask_assignment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.EMPLOYEEID)) {
        COMP.TipToast.msgbox("Error", "Employee wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMtask_assignment = btn.up("FRMtask_assignment");
      var task_assignment = FRMtask_assignment.task_assignment;
      var GRIDtask_assignment = task_assignment.query("grid[pid=GRIDtask_assignment]")[0];

      var vdt = FRMtask_assignment.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMtask_assignment.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "task_assignment/task_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtask_assignment.close();
              GRIDtask_assignment.getStore().loadPage(1);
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
      var FRMtask_assignment = btn.up("FRMtask_assignment");
      var task_assignment = FRMtask_assignment.task_assignment;
      var GRIDtask_assignment = task_assignment.query("grid[pid=GRIDtask_assignment]")[0];

      var FRM = FRMtask_assignment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Task Assignment ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "task_assignment/task_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtask_assignment.close();
              GRIDtask_assignment.getStore().reload();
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

      var gridEmp = me.query("grid[pid=GRIDsel_employee]")[0];
      var storeEmp = gridEmp.getStore();
      var doHighlightEmp = function () {
        var idx = storeEmp.findExact("ID", vheader.EMPLOYEEID);
        if (idx !== -1) {
          gridEmp.getSelectionModel().select(idx);
          gridEmp.getView().focusRow(idx);
        }
      };
      if (storeEmp.isLoaded()) {
        doHighlightEmp();
      } else {
        storeEmp.on("load", doHighlightEmp, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
