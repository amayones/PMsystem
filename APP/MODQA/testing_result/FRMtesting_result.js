var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODQA.testing_result.FRMtesting_result", {
  extend: "Ext.window.Window",
  alias: "widget.FRMtesting_result",
  reference: "FRMtesting_result",
  modal: true,
  title: "Testing Result",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.85,
  height: mainpanel.getHeight() * 0.85,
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
            { xtype: "hiddenfield", name: "TESTCASEID" },
            { xtype: "hiddenfield", name: "TESTERID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Test No", name: "TESTNO", fieldCls: "fieldlock", readOnly: true, width: 150 },
                { xtype: "textfield", fieldLabel: "Test Name", name: "TESTNAME", fieldCls: "fieldlock", readOnly: true, width: 230},
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Milestone", name: "NAMA_MILESTONE", fieldCls: "fieldlock", readOnly: true, flex: 1  },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Test Date", name: "TESTDATE", fieldCls: "fieldinput", format: "Y-m-d", width: 200 },
                { xtype: "textfield", fieldLabel: "Tester", name: "NAMA_TESTER", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                {
                  xtype: "combobox",
                  fieldLabel: "Result",
                  name: "RESULT",
                  fieldCls: "fieldinput",
                  width: 160,
                  store: ["Pass", "Fail"],
                  editable: false,
                  value: "Pass",
                },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textareafield", fieldLabel: "Actual Result", name: "ACTUALRESULT", fieldCls: "fieldinput", flex: 1, rows: 2 },
                { xtype: "textareafield", fieldLabel: "Notes", name: "NOTES", fieldCls: "fieldinput", flex: 1, rows: 2 },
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
          title: "Pilih Test Case",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_testcase",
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
                  url: vconfig.service_api + "testing_result/testing_result",
                  extraParams: { method: "read_testcase" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "TEST NO", dataIndex: "TESTNO", width: 110 },
                  { header: "TEST NAME", dataIndex: "TESTNAME", flex: 1 },
                  { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
                  { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 140 },
                  { header: "STATUS", dataIndex: "NAMA_STATUS", width: 100 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMtesting_result = grid.up("FRMtesting_result");
                    var FRM = FRMtesting_result.query("form")[0];
                    FRM.getForm().findField("TESTCASEID").setValue(record.get("ID"));
                    FRM.getForm().findField("TESTNO").setValue(record.get("TESTNO"));
                    FRM.getForm().findField("TESTNAME").setValue(record.get("TESTNAME"));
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
          title: "Pilih Tester",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_tester",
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
                  url: vconfig.service_api + "testing_result/testing_result",
                  extraParams: { method: "read_employee" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "NIK", dataIndex: "NIK", width: 90 },
                  { header: "TESTER", dataIndex: "NAMA_EMPLOYEE", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMtesting_result = grid.up("FRMtesting_result");
                    var FRM = FRMtesting_result.query("form")[0];
                    FRM.getForm().findField("TESTERID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_TESTER").setValue(record.get("NAMA_EMPLOYEE"));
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
              btn.up("FRMtesting_result").handler_btsave_click(btn);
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
              btn.up("FRMtesting_result").handler_btdelete_click(btn);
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
      var FRMtesting_result = btn.up("FRMtesting_result");
      var FRM = FRMtesting_result.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TESTCASEID)) {
        COMP.TipToast.msgbox("Error", "Test Case wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TESTDATE)) {
        COMP.TipToast.msgbox("Error", "Test Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TESTERID)) {
        COMP.TipToast.msgbox("Error", "Tester wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.RESULT)) {
        COMP.TipToast.msgbox("Error", "Result wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ACTUALRESULT)) {
        COMP.TipToast.msgbox("Error", "Actual Result wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.NOTES)) {
        COMP.TipToast.msgbox("Error", "Notes wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMtesting_result = btn.up("FRMtesting_result");
      var testing_result = FRMtesting_result.testing_result;
      var GRIDtesting_result = testing_result.query("grid[pid=GRIDtesting_result]")[0];

      var vdt = FRMtesting_result.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMtesting_result.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "testing_result/testing_result", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtesting_result.close();
              GRIDtesting_result.getStore().reload();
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
      var FRMtesting_result = btn.up("FRMtesting_result");
      var testing_result = FRMtesting_result.testing_result;
      var GRIDtesting_result = testing_result.query("grid[pid=GRIDtesting_result]")[0];

      var FRM = FRMtesting_result.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Testing Result ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });
          var hasil = COMP.run.getservice(vconfig.service_api + "testing_result/testing_result", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMtesting_result.close();
              GRIDtesting_result.getStore().reload();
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

      var gridTestcase = me.query("grid[pid=GRIDsel_testcase]")[0];
      var storeTestcase = gridTestcase.getStore();
      var doHighlightTestcase = function () {
        var idx = storeTestcase.findExact("ID", vheader.TESTCASEID);
        if (idx !== -1) {
          gridTestcase.getSelectionModel().select(idx);
          gridTestcase.getView().focusRow(idx);
        }
      };
      if (storeTestcase.isLoaded()) {
        doHighlightTestcase();
      } else {
        storeTestcase.on("load", doHighlightTestcase, me, { single: true });
      }

      var gridTester = me.query("grid[pid=GRIDsel_tester]")[0];
      var storeTester = gridTester.getStore();
      var doHighlightTester = function () {
        var idx = storeTester.findExact("ID", vheader.TESTERID);
        if (idx !== -1) {
          gridTester.getSelectionModel().select(idx);
          gridTester.getView().focusRow(idx);
        }
      };
      if (storeTester.isLoaded()) {
        doHighlightTester();
      } else {
        storeTester.on("load", doHighlightTester, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
