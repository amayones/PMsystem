var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.project_closing.FRMproject_closing", {
  extend: "Ext.window.Window",
  alias: "widget.FRMproject_closing",
  reference: "FRMproject_closing",
  modal: true,
  title: "Project Closing",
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
            { xtype: "hiddenfield", name: "PROJECTID" },
            { xtype: "hiddenfield", name: "STATUSID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
                { xtype: "textfield", fieldLabel: "Client", name: "NAMA_CLIENT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Closing Date", name: "CLOSINGDATE", fieldCls: "fieldinput", format: "Y-m-d", width: 210 },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, width: 200 },
                { xtype: "textfield", fieldLabel: "Closed By", name: "CLOSEDBY", fieldCls: "fieldinput", flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textareafield", fieldLabel: "Closing Summary", name: "CLOSINGSUMMARY", fieldCls: "fieldinput", flex: 1, rows: 3 }],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textareafield", fieldLabel: "Lessons Learned", name: "LESSONLEARNED", fieldCls: "fieldinput", flex: 1, rows: 3 }],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textareafield", fieldLabel: "Final Remark", name: "FINALREMARK", fieldCls: "fieldinput", flex: 1, rows: 2 }],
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
          title: "Pilih Project",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_project",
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
                  url: vconfig.service_api + "project_closing/project_closing",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "PROJECT CODE", dataIndex: "KODE", width: 140 },
                  { header: "PROJECT NAME", dataIndex: "NAMA_PROJECT", flex: 1 },
                  { header: "CLIENT", dataIndex: "NAMA_CLIENT", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMproject_closing = grid.up("FRMproject_closing");
                    var FRM = FRMproject_closing.query("form")[0];
                    FRM.getForm().findField("PROJECTID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("NAMA_CLIENT").setValue(record.get("NAMA_CLIENT"));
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
              scrollable: false,
              selModel: { selType: "rowmodel", mode: "SINGLE" },
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "project_closing/project_closing",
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
                    var FRMproject_closing = grid.up("FRMproject_closing");
                    var FRM = FRMproject_closing.query("form")[0];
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
              btn.up("FRMproject_closing").handler_btsave_click(btn);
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
              btn.up("FRMproject_closing").handler_btdelete_click(btn);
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
      var FRMproject_closing = btn.up("FRMproject_closing");
      var FRM = FRMproject_closing.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROJECTID)) {
        COMP.TipToast.msgbox("Error", "Project wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.CLOSINGDATE)) {
        COMP.TipToast.msgbox("Error", "Closing Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.CLOSINGSUMMARY)) {
        COMP.TipToast.msgbox("Error", "Closing Summary wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.LESSONLEARNED)) {
        COMP.TipToast.msgbox("Error", "Lessons Learned wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.CLOSEDBY)) {
        COMP.TipToast.msgbox("Error", "Closed By wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.FINALREMARK)) {
        COMP.TipToast.msgbox("Error", "Final Remark wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMproject_closing = btn.up("FRMproject_closing");
      var project_closing = FRMproject_closing.project_closing;
      var GRIDproject_closing = project_closing.query("grid[pid=GRIDproject_closing]")[0];

      var vdt = FRMproject_closing.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMproject_closing.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_closing/project_closing", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_closing.close();
              GRIDproject_closing.getStore().reload();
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
      var FRMproject_closing = btn.up("FRMproject_closing");
      var project_closing = FRMproject_closing.project_closing;
      var GRIDproject_closing = project_closing.query("grid[pid=GRIDproject_closing]")[0];

      var FRM = FRMproject_closing.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Project Closing ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_closing/project_closing", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_closing.close();
              GRIDproject_closing.getStore().reload();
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
