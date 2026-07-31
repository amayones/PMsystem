var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODQA.test_case.FRMtest_case", {
  extend: "Ext.window.Window",
  alias: "widget.FRMtest_case",
  reference: "FRMtest_case",
  modal: true,
  title: "Test Case",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.8,
  minWidth: 800,
  minHeight: 520,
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
            { xtype: "hiddenfield", name: "PRIORITYID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 120, labelAlign: "left" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, width: 300 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, width: 240 },
                { xtype: "textfield", fieldLabel: "Activity", name: "ACTIVITY", fieldCls: "fieldlock", readOnly: true, width: 260 },
                { xtype: "textfield", fieldLabel: "Task", name: "TASKNAME", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 120, labelAlign: "left" },
              items: [
                { xtype: "textfield", fieldLabel: "Test Name", name: "TESTNAME", fieldCls: "fieldinput", allowBlank: false, flex: 1 },
                { xtype: "textfield", fieldLabel: "Priority", name: "NAMA_PRIORITY", fieldCls: "fieldlock", readOnly: true, width: 200 },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, width: 200 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 120, labelAlign: "left" },
              items: [
                { xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", fieldCls: "fieldinput", flex: 1, rows: 2 },
                { xtype: "textareafield", fieldLabel: "Pre-condition", name: "PRECONDITION", fieldCls: "fieldinput", flex: 1, rows: 2 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0", labelWidth: 120, labelAlign: "left" },
              items: [
                { xtype: "textareafield", fieldLabel: "Steps", name: "STEPS", fieldCls: "fieldinput", flex: 1, rows: 2 },
                { xtype: "textareafield", fieldLabel: "Expected Result", name: "EXPECTEDRESULT", fieldCls: "fieldinput", flex: 1, rows: 2 },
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
                  url: vconfig.service_api + "test_case/test_case",
                  extraParams: { method: "read_task" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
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
                    var FRMtest_case = grid.up("FRMtest_case");
                    var FRM = FRMtest_case.query("form")[0];
                    FRM.getForm().findField("TASKID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("NAMA_MILESTONE").setValue(record.get("NAMA_MILESTONE"));
                    FRM.getForm().findField("ACTIVITY").setValue(record.get("ACTIVITY"));
                    FRM.getForm().findField("TASKNAME").setValue(record.get("TASKNAME"));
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
                  url: vconfig.service_api + "test_case/test_case",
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
                    var FRMtest_case = grid.up("FRMtest_case");
                    var FRM = FRMtest_case.query("form")[0];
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
                  url: vconfig.service_api + "test_case/test_case",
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
                    var FRMtest_case = grid.up("FRMtest_case");
                    var FRM = FRMtest_case.query("form")[0];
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
              btn.up("FRMtest_case").handler_btsave_click(btn);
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
              btn.up("FRMtest_case").handler_btdelete_click(btn);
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
      var FRMtest_case = btn.up("FRMtest_case");
      var FRM = FRMtest_case.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TESTNAME)) {
        COMP.TipToast.msgbox("Error", "Test Name wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PRIORITYID)) {
        COMP.TipToast.msgbox("Error", "Priority wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Description wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PRECONDITION)) {
        COMP.TipToast.msgbox("Error", "Pre-condition wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STEPS)) {
        COMP.TipToast.msgbox("Error", "Steps wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.EXPECTEDRESULT)) {
        COMP.TipToast.msgbox("Error", "Expected Result wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMtest_case = btn.up("FRMtest_case");
      var test_case = FRMtest_case.test_case;
      var GRIDtest_case = test_case.query("grid[pid=GRIDtest_case]")[0];

      var vdt = FRMtest_case.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMtest_case.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "test_case/test_case", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtest_case.close();
              GRIDtest_case.getStore().reload();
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
      var FRMtest_case = btn.up("FRMtest_case");
      var test_case = FRMtest_case.test_case;
      var GRIDtest_case = test_case.query("grid[pid=GRIDtest_case]")[0];

      var FRM = FRMtest_case.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Test Case ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });
          var hasil = COMP.run.getservice(vconfig.service_api + "test_case/test_case", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtest_case.close();
              GRIDtest_case.getStore().reload();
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
