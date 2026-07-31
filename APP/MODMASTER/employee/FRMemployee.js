var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODMASTER.employee.FRMemployee", {
  extend: "Ext.window.Window",
  alias: "widget.FRMemployee",
  reference: "FRMemployee",
  modal: true,
  title: "Input Employee",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.75,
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
          flex: 1,
          defaults: {
            margin: 10,
          },
          items: [
            { xtype: "hiddenfield", name: "ID" },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { labelAlign: "left", margin: "0 10 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "NIK", name: "NIK", fieldCls: "fieldinput", labelWidth: 90, flex: 1 },
                { xtype: "textfield", fieldLabel: "Email", name: "EMAIL", fieldCls: "fieldinput", labelWidth: 90, flex: 1 },
                { xtype: "textfield", fieldLabel: "Phone", name: "PHONE", fieldCls: "fieldinput", labelWidth: 90, flex: 1, maskRe: /[0-9]/, stripCharsRe: /[^0-9]/g },
                { xtype: "textfield", fieldLabel: "Nama Employee", name: "NAMA_EMPLOYEE", fieldCls: "fieldinput", labelWidth: 110, flex: 1, margin: 0 },
              ],
            },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { labelAlign: "left", margin: "0 10 0 0" },
              items: [
                {
                  xtype: "combobox",
                  fieldLabel: "User Group",
                  name: "USERGROUP",
                  flex: 1,
                  labelWidth: 90,
                  fieldCls: "fieldinput",
                  displayField: "DEFCODE",
                  valueField: "DEFCODE",
                  queryMode: "remote",
                  minChars: 0,
                  triggerAction: "all",
                  editable: false,
                  store: {
                    autoLoad: true,
                    proxy: {
                      type: "ajax",
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "user_login/user_login",
                      extraParams: { method: "read_usergroup" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                },
                {
                  xtype: "combobox",
                  fieldLabel: "Department",
                  name: "USERDEPT",
                  flex: 1,
                  labelWidth: 90,
                  fieldCls: "fieldinput",
                  displayField: "NAMA_DEPARTMENT",
                  valueField: "KODE",
                  queryMode: "remote",
                  minChars: 0,
                  triggerAction: "all",
                  editable: false,
                  store: {
                    autoLoad: true,
                    proxy: {
                      type: "ajax",
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "employee/employee",
                      extraParams: { method: "read_department" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                },
                { xtype: "textfield", fieldLabel: "Jabatan", name: "JABATAN", fieldCls: "fieldinput", labelWidth: 90, flex: 1 },
                { xtype: "textfield", inputType: "password", fieldLabel: "Password", name: "USERPASSWORD", fieldCls: "fieldinput", labelWidth: 90, flex: 1, margin: 0 },
              ],
            },
            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { labelAlign: "left", margin: "0 10 0 0" },
              items: [
                {
                  xtype: "combobox",
                  fieldLabel: "Company",
                  name: "KODE_COMPANY",
                  flex: 1,
                  labelWidth: 90,
                  fieldCls: "fieldinput",
                  displayField: "NAMA_COMPANY",
                  valueField: "KODE",
                  queryMode: "remote",
                  editable: true,
                  minChars: 0,
                  triggerAction: "all",
                  store: {
                    autoLoad: true,
                    proxy: {
                      type: "ajax",
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "employee/employee",
                      extraParams: { method: "read_company" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                  listeners: {
                    select: function (combo, record) {
                      try {
                        var FRMemployee = combo.up("FRMemployee");
                        var cbBranch = FRMemployee.query("combobox[name=KODE_BRANCH]")[0];
                        cbBranch.clearValue();
                        cbBranch.getStore().load({
                          params: { method: "read_branch", KODE_COMPANY: record.get("KODE") },
                        });
                      } catch (ex) {
                        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                      }
                    },
                  },
                },
                {
                  xtype: "combobox",
                  fieldLabel: "Branch",
                  name: "KODE_BRANCH",
                  flex: 1,
                  labelWidth: 90,
                  fieldCls: "fieldinput",
                  displayField: "NAMA_BRANCH",
                  valueField: "KODE",
                  queryMode: "remote",
                  editable: true,
                  minChars: 0,
                  triggerAction: "all",
                  store: {
                    autoLoad: false,
                    proxy: {
                      type: "ajax",
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "employee/employee",
                      extraParams: { method: "read_branch" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                },
                { xtype: "datefield", fieldLabel: "Tgl Masuk", name: "TANGGAL_MASUK", fieldCls: "fieldinput", format: "Y-m-d", labelWidth: 90, flex: 1 },
                {
                  xtype: "combobox",
                  fieldLabel: "Status Aktif",
                  name: "ISACTIVE",
                  fieldCls: "fieldinput",
                  queryMode: "local",
                  displayField: "text",
                  valueField: "value",
                  editable: false,
                  value: "YES",
                  labelWidth: 90,
                  flex: 1,
                  margin: 0,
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
          ],
        },
      ],
    },
    {
      xtype: "container",
      flex: 1,
      layout: { type: "hbox", pack: "start", align: "stretch" },
      margin: "0 0 0 0",
      defaults: { margin: "0 0 0 0" },
      items: [
        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Skill Matrix",
          dockedItems: [
            {
              xtype: "toolbar",
              dock: "top",
              height: 28,
              items: [
                "-",
                {
                  xtype: "button",
                  text: "Pilih Skill",
                  icon: vconfig.getstyle + "icon/add.png",
                  handler: function (btn) {
                    try {
                      var FRMemployee = btn.up("FRMemployee");
                      FRMemployee.open_pilih_skill(btn);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
                "-",
              ],
            },
          ],
          items: [
            {
              xtype: "grid",
              pid: "GRIDskill_matrix",
              flex: 1,
              emptyText: "Belum ada skill",
              store: {
                fields: ["KODE_SKILL", "NAMA_SKILL", "KATEGORI"],
                data: [],
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  {
                    xtype: "actioncolumn",
                    width: 30,
                    align: "center",
                    menuDisabled: true,
                    sortable: false,
                    items: [
                      {
                        icon: vconfig.getstyle + "icon/delete.ico",
                        tooltip: "Hapus",
                        handler: function (xgrid, rowIndex) {
                          xgrid.getStore().removeAt(rowIndex);
                        },
                      },
                    ],
                  },
                  { header: "KODE SKILL", dataIndex: "KODE_SKILL", width: 110 },
                  { header: "NAMA SKILL", dataIndex: "NAMA_SKILL", flex: 1 },
                  { header: "KATEGORI", dataIndex: "KATEGORI", width: 120 },
                ],
              },
            },
          ],
        },
        {
          xtype: "panel",
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Technology Matrix",
          margin: "0 0 0 0",
          dockedItems: [
            {
              xtype: "toolbar",
              dock: "top",
              height: 28,
              items: [
                "-",
                {
                  xtype: "button",
                  text: "Pilih Technology",
                  icon: vconfig.getstyle + "icon/add.png",
                  handler: function (btn) {
                    try {
                      var FRMemployee = btn.up("FRMemployee");
                      FRMemployee.open_pilih_technology(btn);
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
                "-",
              ],
            },
          ],
          items: [
            {
              xtype: "grid",
              pid: "GRIDtech_matrix",
              flex: 1,
              emptyText: "Belum ada technology",
              store: {
                fields: ["KODE_TECHNOLOGY", "NAMA_TECHNOLOGY", "KATEGORI"],
                data: [],
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  {
                    xtype: "actioncolumn",
                    width: 30,
                    align: "center",
                    menuDisabled: true,
                    sortable: false,
                    items: [
                      {
                        icon: vconfig.getstyle + "icon/delete.ico",
                        tooltip: "Hapus",
                        handler: function (xgrid, rowIndex) {
                          xgrid.getStore().removeAt(rowIndex);
                        },
                      },
                    ],
                  },
                  { header: "KODE TECHNOLOGY", dataIndex: "KODE_TECHNOLOGY", width: 130 },
                  { header: "NAMA TECHNOLOGY", dataIndex: "NAMA_TECHNOLOGY", flex: 1 },
                  { header: "KATEGORI", dataIndex: "KATEGORI", width: 120 },
                ],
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
              var FRMemployee = btn.up("FRMemployee");
              FRMemployee.handler_btsave_click(btn);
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
              var FRMemployee = btn.up("FRMemployee");
              FRMemployee.handler_btdelete_click(btn);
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

  // ======================================================
  // HANDLER AREA
  open_pilih_skill: function (btn) {
    try {
      var FRMemployee = btn.up("FRMemployee");
      var GRIDskill_matrix = FRMemployee.query("grid[pid=GRIDskill_matrix]")[0];

      var existing = [];
      GRIDskill_matrix.getStore().each(function (r) {
        existing.push(r.get("KODE_SKILL"));
      });

      var popup = Ext.create("Ext.window.Window", {
        title: "Pilih Skill",
        modal: true,
        closeAction: "destroy",
        centered: true,
        width: mainpanel.getWidth() * 0.45,
        height: mainpanel.getHeight() * 0.55,
        layout: { type: "vbox", align: "stretch" },
        bodyStyle: "background:#FFFFFF",
        items: [
          {
            xtype: "grid",
            pid: "GRIDpilih_skill",
            flex: 1,
            selModel: { selType: "checkboxmodel", mode: "MULTI" },
            emptyText: "No data",
            store: {
              autoLoad: true,
              proxy: {
                type: "ajax",
                disableCaching: false,
                noCache: false,
                headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                actionMethods: { read: "POST" },
                url: vconfig.service_api + "employee/employee",
                extraParams: { method: "read_skill" },
                reader: { type: "json", rootProperty: "Rows" },
              },
              listeners: {
                load: function (store) {
                  var grid = popup.query("grid[pid=GRIDpilih_skill]")[0];
                  var toSelect = [];
                  store.each(function (r) {
                    if (existing.indexOf(r.get("KODE")) !== -1) {
                      toSelect.push(r);
                    }
                  });
                  if (toSelect.length > 0) {
                    grid.getSelectionModel().select(toSelect);
                  }
                },
              },
            },
            columns: {
              items: [
                { header: "KODE", dataIndex: "KODE", width: 110 },
                { header: "NAMA SKILL", dataIndex: "NAMA_SKILL", flex: 1 },
                { header: "KATEGORI", dataIndex: "KATEGORI", width: 120 },
              ],
            },
          },
        ],
        dockedItems: [
          {
            xtype: "toolbar",
            dock: "top",
            height: 30,
            items: [
              "-",
              {
                xtype: "button",
                text: "Pilih",
                icon: vconfig.getstyle + "icon/save.ico",
                handler: function (b) {
                  try {
                    var grid = popup.query("grid[pid=GRIDpilih_skill]")[0];
                    var selected = grid.getSelectionModel().getSelection();
                    var newData = [];
                    Ext.each(selected, function (r) {
                      newData.push({
                        KODE_SKILL: r.get("KODE"),
                        NAMA_SKILL: r.get("NAMA_SKILL"),
                        KATEGORI: r.get("KATEGORI"),
                      });
                    });
                    GRIDskill_matrix.getStore().loadData(newData);
                    popup.close();
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
              "-",
            ],
          },
        ],
      });
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  open_pilih_technology: function (btn) {
    try {
      var FRMemployee = btn.up("FRMemployee");
      var GRIDtech_matrix = FRMemployee.query("grid[pid=GRIDtech_matrix]")[0];

      var existing = [];
      GRIDtech_matrix.getStore().each(function (r) {
        existing.push(r.get("KODE_TECHNOLOGY"));
      });

      var popup = Ext.create("Ext.window.Window", {
        title: "Pilih Technology",
        modal: true,
        closeAction: "destroy",
        centered: true,
        width: mainpanel.getWidth() * 0.45,
        height: mainpanel.getHeight() * 0.55,
        layout: { type: "vbox", align: "stretch" },
        bodyStyle: "background:#FFFFFF",
        items: [
          {
            xtype: "grid",
            pid: "GRIDpilih_technology",
            flex: 1,
            selModel: { selType: "checkboxmodel", mode: "MULTI" },
            emptyText: "No data",
            store: {
              autoLoad: true,
              proxy: {
                type: "ajax",
                disableCaching: false,
                noCache: false,
                headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                actionMethods: { read: "POST" },
                url: vconfig.service_api + "employee/employee",
                extraParams: { method: "read_technology" },
                reader: { type: "json", rootProperty: "Rows" },
              },
              listeners: {
                load: function (store) {
                  var grid = popup.query("grid[pid=GRIDpilih_technology]")[0];
                  var toSelect = [];
                  store.each(function (r) {
                    if (existing.indexOf(r.get("KODE")) !== -1) {
                      toSelect.push(r);
                    }
                  });
                  if (toSelect.length > 0) {
                    grid.getSelectionModel().select(toSelect);
                  }
                },
              },
            },
            columns: {
              items: [
                { header: "KODE", dataIndex: "KODE", width: 110 },
                { header: "NAMA TECHNOLOGY", dataIndex: "NAMA_TECHNOLOGY", flex: 1 },
                { header: "KATEGORI", dataIndex: "KATEGORI", width: 120 },
              ],
            },
          },
        ],
        dockedItems: [
          {
            xtype: "toolbar",
            dock: "top",
            height: 30,
            items: [
              "-",
              {
                xtype: "button",
                text: "Pilih",
                icon: vconfig.getstyle + "icon/save.ico",
                handler: function (b) {
                  try {
                    var grid = popup.query("grid[pid=GRIDpilih_technology]")[0];
                    var selected = grid.getSelectionModel().getSelection();
                    var newData = [];
                    Ext.each(selected, function (r) {
                      newData.push({
                        KODE_TECHNOLOGY: r.get("KODE"),
                        NAMA_TECHNOLOGY: r.get("NAMA_TECHNOLOGY"),
                        KATEGORI: r.get("KATEGORI"),
                      });
                    });
                    GRIDtech_matrix.getStore().loadData(newData);
                    popup.close();
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
              "-",
            ],
          },
        ],
      });
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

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
      var FRMemployee = btn.up("FRMemployee");
      var FRM = FRMemployee.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);
      var isEdit = FRMemployee.isEdit === true;

      if (Ext.isEmpty(dtval.NIK)) {
        COMP.TipToast.msgbox("Error", "Input NIK lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.NAMA_EMPLOYEE)) {
        COMP.TipToast.msgbox("Error", "Input Nama Employee lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.EMAIL)) {
        COMP.TipToast.msgbox("Error", "Input Email lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.PHONE)) {
        COMP.TipToast.msgbox("Error", "Input Phone lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (/[^0-9]/.test(dtval.PHONE)) {
        COMP.TipToast.msgbox("Error", "Phone hanya boleh angka", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USERGROUP)) {
        COMP.TipToast.msgbox("Error", "Pilih User Group lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.USERDEPT)) {
        COMP.TipToast.msgbox("Error", "Pilih Department lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.JABATAN)) {
        COMP.TipToast.msgbox("Error", "Input Jabatan lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (!isEdit && Ext.isEmpty(dtval.USERPASSWORD)) {
        COMP.TipToast.msgbox("Error", "Input Password lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KODE_COMPANY)) {
        COMP.TipToast.msgbox("Error", "Pilih Company lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.KODE_BRANCH)) {
        COMP.TipToast.msgbox("Error", "Pilih Branch lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.TANGGAL_MASUK)) {
        COMP.TipToast.msgbox("Error", "Pilih Tgl Masuk lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.ISACTIVE)) {
        COMP.TipToast.msgbox("Error", "Pilih Status Aktif lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      var GRIDskill_matrix = FRMemployee.query("grid[pid=GRIDskill_matrix]")[0];
      var vskill = [];
      GRIDskill_matrix.getStore().each(function (r) {
        vskill.push({ KODE_SKILL: r.get("KODE_SKILL") });
      });
      var GRIDtech_matrix = FRMemployee.query("grid[pid=GRIDtech_matrix]")[0];
      var vtechnology = [];
      GRIDtech_matrix.getStore().each(function (r) {
        vtechnology.push({ KODE_TECHNOLOGY: r.get("KODE_TECHNOLOGY") });
      });

      return { dtval: dtval, vskill: vskill, vtechnology: vtechnology };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMemployee = btn.up("FRMemployee");
      var employee = FRMemployee.employee;
      var GRIDemployee = employee.query("grid[pid=GRIDemployee]")[0];

      var vdt = FRMemployee.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMemployee.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button != "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
            vskill: Ext.encode(vdt.vskill),
            vtechnology: Ext.encode(vdt.vtechnology),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "employee/employee", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMemployee.close();
              GRIDemployee.getStore().reload();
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
      var FRMemployee = btn.up("FRMemployee");
      var employee = FRMemployee.employee;
      var GRIDemployee = employee.query("grid[pid=GRIDemployee]")[0];

      var FRM = FRMemployee.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Employee ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: "proses_delete",
            ID: dtval.ID,
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "employee/employee", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var response = Ext.decode(content, true);
            var val = response[0];

            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMemployee.close();
              GRIDemployee.getStore().reload();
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
