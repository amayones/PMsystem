var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.create_project.FRMcreate_project", {
  extend: "Ext.window.Window",
  alias: "widget.FRMcreate_project",
  reference: "FRMcreate_project",
  modal: true,
  title: "Input Project",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.55,
  maxHeight: mainpanel.getHeight() * 0.9,
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  layout: { type: "fit" },
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      scrollable: false,
      bodyPadding: "10 15 10 15",
      defaults: {
        xtype: "textfield",
        anchor: "100%",
        labelWidth: 130,
        fieldCls: "fieldinput",
        margin: "0 0 6 0",
      },
      items: [
        { xtype: "hiddenfield", name: "ID" },
        { xtype: "hiddenfield", name: "KODE" },
        {
          xtype: "container",
          layout: { type: "hbox", align: "middle" },
          margin: "0 0 6 0",
          items: [
            {
              xtype: "textfield",
              fieldLabel: "Nama Project",
              name: "NAMA_PROJECT",
              fieldCls: "fieldinput",
              labelWidth: 130,
              flex: 1,
            },
          ],
        },
        {
          xtype: "combobox",
          fieldLabel: "Client",
          name: "KODE_CLIENT",
          fieldCls: "fieldinput",
          displayField: "NAMA_CLIENT",
          valueField: "KODE",
          queryMode: "remote",
          minChars: 0,
          triggerAction: "all",
          editable: true,
          store: {
            autoLoad: true,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "create_project/create_project",
              extraParams: { method: "read_client" },
              reader: { type: "json", rootProperty: "Rows" },
            },
          },
        },
        {
          xtype: "combobox",
          fieldLabel: "Company",
          name: "KODE_COMPANY",
          fieldCls: "fieldinput",
          displayField: "NAMA_COMPANY",
          valueField: "KODE",
          queryMode: "remote",
          minChars: 0,
          triggerAction: "all",
          editable: true,
          store: {
            autoLoad: true,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "create_project/create_project",
              extraParams: { method: "read_company" },
              reader: { type: "json", rootProperty: "Rows" },
            },
          },
        },
        {
          xtype: "container",
          layout: { type: "hbox", align: "middle" },
          margin: "0 0 6 0",
          items: [
            {
              xtype: "combobox",
              fieldLabel: "Project Type",
              name: "KODE_PROJECTTYPE",
              fieldCls: "fieldinput",
              displayField: "NAMA_PROJECTTYPE",
              valueField: "KODE",
              queryMode: "remote",
              minChars: 0,
              triggerAction: "all",
              editable: true,
              labelWidth: 130,
              flex: 1,
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "create_project/create_project",
                  extraParams: { method: "read_project_type" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
            },
            {
              xtype: "combobox",
              fieldLabel: "Priority",
              name: "KODE_PRIORITY",
              fieldCls: "fieldinput",
              displayField: "NAMA_PRIORITY",
              valueField: "KODE",
              queryMode: "remote",
              minChars: 0,
              triggerAction: "all",
              editable: true,
              labelWidth: 80,
              flex: 1,
              margin: "0 0 0 10",
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "create_project/create_project",
                  extraParams: { method: "read_priority" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
            },
          ],
        },
        {
          xtype: "container",
          layout: { type: "hbox", align: "middle" },
          margin: "0 0 6 0",
          items: [
            {
              xtype: "combobox",
              fieldLabel: "Status",
              name: "KODE_STATUS",
              fieldCls: "fieldinput",
              displayField: "NAMA_STATUS",
              valueField: "KODE",
              queryMode: "remote",
              minChars: 0,
              triggerAction: "all",
              editable: true,
              labelWidth: 130,
              flex: 1,
              store: {
                autoLoad: true,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "create_project/create_project",
                  extraParams: { method: "read_status" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
            },
            {
              xtype: "combobox",
              fieldLabel: "Active",
              name: "ISACTIVE",
              fieldCls: "fieldinput",
              queryMode: "local",
              displayField: "text",
              valueField: "value",
              editable: false,
              value: "YES",
              labelWidth: 80,
              width: 180,
              margin: "0 0 0 10",
              store: {
                fields: ["value", "text"],
                data: [
                  { value: "YES", text: "YES" },
                  { value: "NO", text: "NO" },
                ],
              },
            },
          ],
        },
        {
          xtype: "combobox",
          fieldLabel: "Project Manager",
          name: "PROJECT_MANAGER",
          fieldCls: "fieldinput",
          displayField: "NAMA_EMPLOYEE",
          valueField: "NIK",
          queryMode: "remote",
          minChars: 0,
          triggerAction: "all",
          editable: true,
          store: {
            autoLoad: true,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "create_project/create_project",
              extraParams: { method: "read_employee" },
              reader: { type: "json", rootProperty: "Rows" },
            },
          },
        },
        {
          xtype: "container",
          layout: { type: "hbox", align: "middle" },
          margin: "0 0 6 0",
          items: [
            {
              xtype: "datefield",
              fieldLabel: "Start Date",
              name: "START_DATE",
              fieldCls: "fieldinput",
              format: "Y-m-d",
              labelWidth: 130,
              flex: 1,
              listeners: {
                change: function (field, newVal) {
                  var form = field.up("form");
                  if (form) {
                    var endField = form.getForm().findField("END_DATE");
                    if (endField) {
                      endField.setMinValue(newVal);
                    }
                  }
                },
              },
            },
            {
              xtype: "datefield",
              fieldLabel: "End Date",
              name: "END_DATE",
              fieldCls: "fieldinput",
              format: "Y-m-d",
              labelWidth: 90,
              flex: 1,
              margin: "0 0 0 10",
              listeners: {
                change: function (field, newVal) {
                  var form = field.up("form");
                  if (form) {
                    var startField = form.getForm().findField("START_DATE");
                    if (startField) {
                      startField.setMaxValue(newVal);
                    }
                  }
                },
              },
            },
          ],
        },
        { xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", fieldCls: "fieldinput", rows: 3, margin: "0 0 0 0" },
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
              var FRMcreate_project = btn.up("FRMcreate_project");
              FRMcreate_project.handler_btsave_click(btn);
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
              var FRMcreate_project = btn.up("FRMcreate_project");
              FRMcreate_project.handler_btdelete_click(btn);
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
  // ====================================================
  // HANDLER AREA
  validasi_save: function (btn) {
    try {
      var FRMcreate_project = btn.up("FRMcreate_project");
      var FRM = FRMcreate_project.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.NAMA_PROJECT)) {
        COMP.TipToast.msgbox("Error", "Input Nama Project lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KODE_CLIENT)) {
        COMP.TipToast.msgbox("Error", "Pilih Client lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KODE_COMPANY)) {
        COMP.TipToast.msgbox("Error", "Pilih Company lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KODE_PROJECTTYPE)) {
        COMP.TipToast.msgbox("Error", "Pilih Project Type lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KODE_PRIORITY)) {
        COMP.TipToast.msgbox("Error", "Pilih Priority lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.KODE_STATUS)) {
        COMP.TipToast.msgbox("Error", "Pilih Status lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ISACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Active lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PROJECT_MANAGER)) {
        COMP.TipToast.msgbox("Error", "Pilih Project Manager lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.START_DATE)) {
        COMP.TipToast.msgbox("Error", "Input Start Date lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.END_DATE)) {
        COMP.TipToast.msgbox("Error", "Input End Date lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Input Description lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (new Date(dtval.END_DATE) < new Date(dtval.START_DATE)) {
        COMP.TipToast.msgbox("Error", "End Date tidak boleh lebih kecil dari Start Date.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMcreate_project = btn.up("FRMcreate_project");
      var create_project = FRMcreate_project.create_project;
      var GRIDcreate_project = create_project.query("grid[pid=GRIDcreate_project]")[0];

      var vdt = FRMcreate_project.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMcreate_project.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "create_project/create_project", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMcreate_project.close();
              GRIDcreate_project.getStore().reload();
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
      var FRMcreate_project = btn.up("FRMcreate_project");
      var create_project = FRMcreate_project.create_project;
      var GRIDcreate_project = create_project.query("grid[pid=GRIDcreate_project]")[0];

      var FRM = FRMcreate_project.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data create_project ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "create_project/create_project", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMcreate_project.close();
              GRIDcreate_project.getStore().reload();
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
});
