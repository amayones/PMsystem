var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREPORT.bug_report.FRMbug_report", {
  extend: "Ext.window.Window",
  alias: "widget.FRMbug_report",
  reference: "FRMbug_report",
  modal: true,
  title: "Bug Report",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.5,
  height: mainpanel.getHeight() * 0.75,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "vbox", pack: "start", align: "stretch" },
      margin: "10 10 10 10",
      border: false,
      flex: 1,
      autoScroll: true,
      items: [
        { xtype: "hiddenfield", name: "ID" },
        {
          xtype: "combobox",
          fieldLabel: "Task",
          name: "TASKID",
          displayField: "TASKNO_NAME",
          valueField: "ID",
          editable: false,
          allowBlank: false,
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
        },
        {
          xtype: "datefield",
          fieldLabel: "Bug Date",
          name: "BUGDATE",
          format: "Y-m-d",
          allowBlank: false,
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
        { xtype: "textfield",  fieldLabel: "Title",       name: "TITLE",       allowBlank: false },
        { xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", rows: 3 },
        {
          xtype: "combobox",
          fieldLabel: "Priority",
          name: "PRIORITYID",
          displayField: "NAMA_PRIORITY",
          valueField: "ID",
          editable: false,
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
        },
        {
          xtype: "combobox",
          fieldLabel: "Severity",
          name: "SEVERITY",
          editable: false,
          store: ["Critical", "High", "Medium", "Low"],
          allowBlank: false,
        },
        {
          xtype: "combobox",
          fieldLabel: "Status",
          name: "STATUSID",
          displayField: "NAMA_STATUS",
          valueField: "ID",
          editable: false,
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
        },
        {
          xtype: "combobox",
          fieldLabel: "Reporter",
          name: "REPORTERID",
          displayField: "NAMA_EMPLOYEE",
          valueField: "ID",
          editable: false,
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
        },
        {
          xtype: "datefield",
          fieldLabel: "Target Date",
          name: "TARGETDATE",
          format: "Y-m-d",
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
          format: "Y-m-d",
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
        { xtype: "textareafield", fieldLabel: "Resolution",   name: "RESOLUTION",  rows: 3 },
        { xtype: "textareafield", fieldLabel: "Remark",       name: "REMARK",      rows: 2 },
        {
          xtype: "container",
          layout: { type: "hbox", pack: "center" },
          margin: "10 0 0 0",
          items: [
            {
              xtype: "button",
              text: "Save",
              pid: "btsave",
              width: 70,
              handler: function (btn) {
                try {
                  btn.up("FRMbug_report").handler_btsave_click(btn);
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
            { xtype: "tbspacer", width: 5 },
            {
              xtype: "button",
              text: "Cancel",
              pid: "btcancel",
              width: 70,
              handler: function (btn) {
                try {
                  btn.up("FRMbug_report").close();
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          ],
        },
      ],
    },
  ],

  initComponent: function () {
    this.callParent(arguments);
    if (this.mode === "edit" && this.vdata) {
      var FRM = this.query("form")[0];
      FRM.getForm().setValues(this.vdata);
    }
  },

  validasi_save: function (btn) {
    try {
      var FRMbug_report = btn.up("FRMbug_report");
      var FRM = FRMbug_report.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.TASKID)) {
        COMP.TipToast.msgbox("Error", "Task wajib dipilih.", { cls: "danger", delay: 2000 });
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
      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Description wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PRIORITYID)) {
        COMP.TipToast.msgbox("Error", "Priority wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.SEVERITY)) {
        COMP.TipToast.msgbox("Error", "Severity wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.REPORTERID)) {
        COMP.TipToast.msgbox("Error", "Reporter wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.TARGETDATE)) {
        COMP.TipToast.msgbox("Error", "Target Date wajib diisi.", { cls: "danger", delay: 2000 });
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
      var FRMbug_report  = btn.up("FRMbug_report");
      var FRM            = FRMbug_report.query("form")[0];
      var bug_report     = FRMbug_report.bug_report;
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];

      var vdt = FRMbug_report.validasi_save(btn);
      if (vdt === false) return;

      var dtval  = FRM.getValues(false, false, false, false);
      var method = FRMbug_report.mode === "edit" ? "proses_edit" : "proses_insert";

      Ext.MessageBox.confirm("Konfirmasi", "Konfirmasi Simpan Data?", function (button) {
        if (button === "yes") {
          var params = Ext.encode({ method: method, vdata: Ext.encode(dtval) });
          var hasil  = COMP.run.getservice(vconfig.service_api + "bug_report/bug_report", params, "POST", localStorage.getItem("TDK_JWT"));
          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMbug_report.close();
              GRIDbug_report.getStore().loadPage(1);
            } else {
              COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
            }
          });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
