var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODPROJECT.project_assignment.FRMproject_assignment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMproject_assignment",
  reference: "FRMproject_assignment",
  modal: true,
  title: "Project Assignment",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.85,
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
            { xtype: "hiddenfield", name: "EMPLOYEEID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Project Code", name: "KODE_PROJECT", fieldCls: "fieldlock", readOnly: true, width: 220 },
                { xtype: "textfield", fieldLabel: "Project Name", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Employee NIK", name: "NIK", fieldCls: "fieldlock", readOnly: true, width: 220 },
                { xtype: "textfield", fieldLabel: "Employee Name", name: "NAMA_EMPLOYEE", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                {
                  xtype: "combobox",
                  fieldLabel: "Role",
                  name: "ROLE",
                  fieldCls: "fieldinput",
                  queryMode: "local",
                  displayField: "text",
                  valueField: "value",
                  editable: false,
                  width: 500,
                  store: {
                    fields: ["value", "text"],
                    data: [
                      { value: "Project Manager", text: "Project Manager" },
                      { value: "Backend Developer", text: "Backend Developer" },
                      { value: "Frontend Developer", text: "Frontend Developer" },
                      { value: "Fullstack Developer", text: "Fullstack Developer" },
                      { value: "UI/UX Designer", text: "UI/UX Designer" },
                      { value: "QA Engineer", text: "QA Engineer" },
                      { value: "DevOps Engineer", text: "DevOps Engineer" },
                      { value: "Business Analyst", text: "Business Analyst" },
                      { value: "System Analyst", text: "System Analyst" },
                      { value: "Mobile Developer", text: "Mobile Developer" },
                    ],
                  },
                },
                { xtype: "numberfield", fieldLabel: "Allocation (%)", name: "ALLOCATION", fieldCls: "fieldinput", minValue: 1, maxValue: 100, value: 100, width: 160, allowDecimals: false, allowExponential: false },
                {
                  xtype: "datefield",
                  fieldLabel: "Start Date",
                  name: "STARTDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 190,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var endField = form.getForm().findField("ENDDATE");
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
                  name: "ENDDATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 190,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var startField = form.getForm().findField("STARTDATE");
                        if (startField) {
                          startField.setMaxValue(newVal);
                        }
                      }
                    },
                  },
                },
                {
                  xtype: "combobox",
                  fieldLabel: "Status",
                  name: "STATUS",
                  fieldCls: "fieldinput",
                  queryMode: "local",
                  displayField: "text",
                  valueField: "value",
                  editable: false,
                  value: "ACTIVE",
                  flex: 1,
                  store: {
                    fields: ["value", "text"],
                    data: [
                      { value: "ACTIVE", text: "ACTIVE" },
                      { value: "INACTIVE", text: "INACTIVE" },
                    ],
                  },
                },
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
                  url: vconfig.service_api + "project_assignment/project_assignment",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "PROJECT NAME", dataIndex: "NAMA_PROJECT", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMproject_assignment = grid.up("FRMproject_assignment");
                    var FRM = FRMproject_assignment.query("form")[0];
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
          title: "Pilih Employee",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_employee",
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
                  url: vconfig.service_api + "project_assignment/project_assignment",
                  extraParams: { method: "read_employee" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "EMPLOYEE NAME", dataIndex: "NAMA_EMPLOYEE", flex: 1 },
                  { header: "JABATAN", dataIndex: "JABATAN", width: 140 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMproject_assignment = grid.up("FRMproject_assignment");
                    var FRM = FRMproject_assignment.query("form")[0];
                    FRM.getForm().findField("EMPLOYEEID").setValue(record.get("ID"));
                    FRM.getForm().findField("NIK").setValue(record.get("NIK"));
                    FRM.getForm().findField("NAMA_EMPLOYEE").setValue(record.get("NAMA_EMPLOYEE"));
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
              btn.up("FRMproject_assignment").handler_btsave_click(btn);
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
              btn.up("FRMproject_assignment").handler_btdelete_click(btn);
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
      var FRMproject_assignment = btn.up("FRMproject_assignment");
      var FRM = FRMproject_assignment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROJECTID)) {
        COMP.TipToast.msgbox("Error", "Project wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.EMPLOYEEID)) {
        COMP.TipToast.msgbox("Error", "Employee wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ROLE)) {
        COMP.TipToast.msgbox("Error", "Role wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ALLOCATION)) {
        COMP.TipToast.msgbox("Error", "Allocation wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.STARTDATE)) {
        COMP.TipToast.msgbox("Error", "Start Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.ENDDATE)) {
        COMP.TipToast.msgbox("Error", "End Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      var alloc = parseInt(dtval.ALLOCATION, 10);
      if (isNaN(alloc) || alloc < 1 || alloc > 100) {
        COMP.TipToast.msgbox("Error", "Allocation harus antara 1 - 100.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (new Date(dtval.ENDDATE) < new Date(dtval.STARTDATE)) {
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
      var FRMproject_assignment = btn.up("FRMproject_assignment");
      var project_assignment = FRMproject_assignment.project_assignment;
      var GRIDproject_assignment = project_assignment.query("grid[pid=GRIDproject_assignment]")[0];

      var vdt = FRMproject_assignment.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMproject_assignment.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_assignment/project_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_assignment.close();
              GRIDproject_assignment.getStore().reload();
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
      var FRMproject_assignment = btn.up("FRMproject_assignment");
      var project_assignment = FRMproject_assignment.project_assignment;
      var GRIDproject_assignment = project_assignment.query("grid[pid=GRIDproject_assignment]")[0];

      var FRM = FRMproject_assignment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Assignment ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "project_assignment/project_assignment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMproject_assignment.close();
              GRIDproject_assignment.getStore().reload();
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

      var gridEmployee = me.query("grid[pid=GRIDsel_employee]")[0];
      var storeEmployee = gridEmployee.getStore();
      var doHighlightEmployee = function () {
        var idx = storeEmployee.findExact("ID", vheader.EMPLOYEEID);
        if (idx !== -1) {
          gridEmployee.getSelectionModel().select(idx);
          gridEmployee.getView().focusRow(idx);
        }
      };
      if (storeEmployee.isLoaded()) {
        doHighlightEmployee();
      } else {
        storeEmployee.on("load", doHighlightEmployee, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
