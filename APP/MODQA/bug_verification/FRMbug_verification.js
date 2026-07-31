var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODQA.bug_verification.FRMbug_verification", {
  extend: "Ext.window.Window",
  alias: "widget.FRMbug_verification",
  reference: "FRMbug_verification",
  modal: true,
  title: "Bug Verification",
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
            { xtype: "hiddenfield", name: "BUGREPORTID" },
            { xtype: "hiddenfield", name: "VERIFIERID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Bug No", name: "BUGNO", fieldCls: "fieldlock", readOnly: true, width: 180 },
                { xtype: "textfield", fieldLabel: "Bug Title", name: "BUG_TITLE", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Severity", name: "SEVERITY", fieldCls: "fieldlock", readOnly: true, width: 150 },
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, width: 300 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Verify Date", name: "VERIFYDATE", fieldCls: "fieldinput", format: "Y-m-d", width: 200 },
                { xtype: "textfield", fieldLabel: "Verifier", name: "NAMA_VERIFIER", fieldCls: "fieldlock", readOnly: true, flex: 1 },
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
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, width: 160 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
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
          flex: 3,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Bug Report",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_bugreport",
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
                  url: vconfig.service_api + "bug_verification/bug_verification",
                  extraParams: { method: "read_bugreport" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "BUG NO", dataIndex: "BUGNO", width: 110 },
                  { header: "TITLE", dataIndex: "TITLE", flex: 1 },
                  { header: "SEVERITY", dataIndex: "SEVERITY", width: 90 },
                  { header: "TASK NO", dataIndex: "TASKNO", width: 110 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 180 },
                  { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMbug_verification = grid.up("FRMbug_verification");
                    var FRM = FRMbug_verification.query("form")[0];
                    FRM.getForm().findField("BUGREPORTID").setValue(record.get("ID"));
                    FRM.getForm().findField("BUGNO").setValue(record.get("BUGNO"));
                    FRM.getForm().findField("BUG_TITLE").setValue(record.get("TITLE"));
                    FRM.getForm().findField("SEVERITY").setValue(record.get("SEVERITY"));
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
          title: "Pilih Verifier",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_verifier",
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
                  url: vconfig.service_api + "bug_verification/bug_verification",
                  extraParams: { method: "read_employee" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "NIK", dataIndex: "NIK", width: 90 },
                  { header: "VERIFIER", dataIndex: "NAMA_EMPLOYEE", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMbug_verification = grid.up("FRMbug_verification");
                    var FRM = FRMbug_verification.query("form")[0];
                    FRM.getForm().findField("VERIFIERID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_VERIFIER").setValue(record.get("NAMA_EMPLOYEE"));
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
                  url: vconfig.service_api + "bug_verification/bug_verification",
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
                    var FRMbug_verification = grid.up("FRMbug_verification");
                    var FRM = FRMbug_verification.query("form")[0];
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
              btn.up("FRMbug_verification").handler_btsave_click(btn);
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
              btn.up("FRMbug_verification").handler_btdelete_click(btn);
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
      var FRMbug_verification = btn.up("FRMbug_verification");
      var FRM = FRMbug_verification.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.BUGREPORTID)) {
        COMP.TipToast.msgbox("Error", "Bug Report wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.VERIFYDATE)) {
        COMP.TipToast.msgbox("Error", "Verify Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.VERIFIERID)) {
        COMP.TipToast.msgbox("Error", "Verifier wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.RESULT)) {
        COMP.TipToast.msgbox("Error", "Result wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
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
      var FRMbug_verification = btn.up("FRMbug_verification");
      var bug_verification = FRMbug_verification.bug_verification;
      var GRIDbug_verification = bug_verification.query("grid[pid=GRIDbug_verification]")[0];

      var vdt = FRMbug_verification.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMbug_verification.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "bug_verification/bug_verification", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMbug_verification.close();
              GRIDbug_verification.getStore().reload();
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
      var FRMbug_verification = btn.up("FRMbug_verification");
      var bug_verification = FRMbug_verification.bug_verification;
      var GRIDbug_verification = bug_verification.query("grid[pid=GRIDbug_verification]")[0];

      var FRM = FRMbug_verification.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Bug Verification ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });
          var hasil = COMP.run.getservice(vconfig.service_api + "bug_verification/bug_verification", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMbug_verification.close();
              GRIDbug_verification.getStore().reload();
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

      var gridBugreport = me.query("grid[pid=GRIDsel_bugreport]")[0];
      var storeBugreport = gridBugreport.getStore();
      var doHighlightBugreport = function () {
        var idx = storeBugreport.findExact("ID", vheader.BUGREPORTID);
        if (idx !== -1) {
          gridBugreport.getSelectionModel().select(idx);
          gridBugreport.getView().focusRow(idx);
        }
      };
      if (storeBugreport.isLoaded()) {
        doHighlightBugreport();
      } else {
        storeBugreport.on("load", doHighlightBugreport, me, { single: true });
      }

      var gridVerifier = me.query("grid[pid=GRIDsel_verifier]")[0];
      var storeVerifier = gridVerifier.getStore();
      var doHighlightVerifier = function () {
        var idx = storeVerifier.findExact("ID", vheader.VERIFIERID);
        if (idx !== -1) {
          gridVerifier.getSelectionModel().select(idx);
          gridVerifier.getView().focusRow(idx);
        }
      };
      if (storeVerifier.isLoaded()) {
        doHighlightVerifier();
      } else {
        storeVerifier.on("load", doHighlightVerifier, me, { single: true });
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
