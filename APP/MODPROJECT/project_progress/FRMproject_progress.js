var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.project_progress.FRMproject_progress", {
  extend: "Ext.window.Window",
  alias: "widget.FRMproject_progress",
  reference: "FRMproject_progress",
  modal: true,
  title: "Update Progress",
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
                { xtype: "textfield", fieldLabel: "Activity", name: "ACTIVITY", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Planned Start", name: "PLANNEDSTARTDATE", fieldCls: "fieldlock", format: "Y-m-d", readOnly: true, flex: 1 },
                { xtype: "datefield", fieldLabel: "Planned End", name: "PLANNEDENDDATE", fieldCls: "fieldlock", format: "Y-m-d", readOnly: true, flex: 1 },
                { xtype: "datefield", fieldLabel: "Actual Start", name: "ACTUALSTARTDATE", fieldCls: "fieldlock", format: "Y-m-d", readOnly: true, flex: 1 },
                { xtype: "datefield", fieldLabel: "Actual End", name: "ACTUALENDDATE", fieldCls: "fieldlock", format: "Y-m-d", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Progress Date", name: "PROGRESSDATE", fieldCls: "fieldinput", format: "Y-m-d", width: 200 },
                { xtype: "numberfield", fieldLabel: "Progress (%)", name: "PROGRESS", fieldCls: "fieldinput", minValue: 0, maxValue: 100, value: 0, width: 160, allowDecimals: false, allowExponential: false },
                { xtype: "textfield", fieldLabel: "Status", name: "NAMA_STATUS", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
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
                  url: vconfig.service_api + "project_progress/project_progress",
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
                    var FRMproject_progress = grid.up("FRMproject_progress");
                    var FRM = FRMproject_progress.query("form")[0];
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
              btn.up("FRMproject_progress").handler_btsave_click(btn);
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
      var FRMproject_progress = btn.up("FRMproject_progress");
      var FRM = FRMproject_progress.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROGRESSDATE)) {
        COMP.TipToast.msgbox("Error", "Progress Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PROGRESS) && dtval.PROGRESS !== 0) {
        COMP.TipToast.msgbox("Error", "Progress wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.REMARK)) {
        COMP.TipToast.msgbox("Error", "Remark wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      var progress = parseInt(dtval.PROGRESS, 10);
      if (isNaN(progress) || progress < 0 || progress > 100) {
        COMP.TipToast.msgbox("Error", "Progress harus antara 0 - 100.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMproject_progress = btn.up("FRMproject_progress");
      var project_progress = FRMproject_progress.project_progress;
      var GRIDproject_progress = project_progress.query("grid[pid=GRIDproject_progress]")[0];

      var vdt = FRMproject_progress.validasi_save(btn);
      if (vdt === false) return;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Konfirmasi Update Progress ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_edit",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_progress/project_progress", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_progress.close();
              GRIDproject_progress.getStore().loadPage(1);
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
