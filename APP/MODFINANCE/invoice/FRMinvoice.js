var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.invoice.FRMinvoice", {
  extend: "Ext.window.Window",
  alias: "widget.FRMinvoice",
  reference: "FRMinvoice",
  modal: true,
  title: "Invoice",
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.65,
  height: mainpanel.getHeight() * 0.65,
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
            { xtype: "hiddenfield", name: "PROJECTID" },
            { xtype: "hiddenfield", name: "BUDGETID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 }],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                {
                  xtype: "combobox",
                  fieldLabel: "Budget Type",
                  name: "BUDGET_TYPE",
                  fieldCls: "fieldinput",
                  displayField: "BUDGET_TYPE",
                  valueField: "ID",
                  editable: false,
                  width: 220,
                  forceSelection: true,
                  store: {
                    proxy: {
                      type: "ajax",
                      disableCaching: false,
                      noCache: false,
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "invoice/invoice",
                      extraParams: { method: "read_budget_type" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                  listeners: {
                    select: function(cb, record) {
                      var FRM = cb.up("form");
                      FRM.getForm().findField("BUDGETID").setValue(record.get("ID"));
                    },
                  },
                },
                { xtype: "textfield", fieldLabel: "Invoice No", name: "INVOICE_NO", fieldCls: "fieldinput", width: 200 },
                {
                  xtype: "datefield",
                  fieldLabel: "Invoice Date",
                  name: "INVOICE_DATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 200,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var endField = form.getForm().findField("DUE_DATE");
                        if (endField) {
                          endField.setMinValue(newVal);
                        }
                      }
                    },
                  },
                },
                {
                  xtype: "datefield",
                  fieldLabel: "Due Date",
                  name: "DUE_DATE",
                  fieldCls: "fieldinput",
                  format: "Y-m-d",
                  width: 200,
                  listeners: {
                    change: function (field, newVal) {
                      var form = field.up("form");
                      if (form) {
                        var startField = form.getForm().findField("INVOICE_DATE");
                        if (startField) {
                          startField.setMaxValue(newVal);
                        }
                      }
                    },
                  },
                },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "numberfield", fieldLabel: "Amount", name: "AMOUNT", fieldCls: "fieldinput", minValue: 0.01, decimalPrecision: 2, allowNegative: false, allowExponential: false, value: 0, width: 220 },
                {
                  xtype: "combobox",
                  fieldLabel: "Status",
                  name: "STATUSID",
                  fieldCls: "fieldinput",
                  displayField: "NAMA_STATUS",
                  valueField: "ID",
                  editable: false,
                  width: 200,
                  store: {
                    autoLoad: true,
                    proxy: {
                      type: "ajax",
                      disableCaching: false,
                      noCache: false,
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "invoice/invoice",
                      extraParams: { method: "read_status" },
                      reader: { type: "json", rootProperty: "Rows" },
                    },
                  },
                },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [{ xtype: "textareafield", fieldLabel: "Description", name: "DESCRIPTION", fieldCls: "fieldinput", flex: 1, rows: 2 }],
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
                  url: vconfig.service_api + "invoice/invoice",
                  extraParams: { method: "read_project" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "CODE", dataIndex: "KODE", width: 120 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", flex: 1 },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMinvoice = grid.up("FRMinvoice");
                    var FRM = FRMinvoice.query("form")[0];
                    FRM.getForm().findField("PROJECTID").setValue(record.get("ID"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    // Load budget types for selected project
                    var cbBudget = FRM.getForm().findField("BUDGET_TYPE");
                    if (cbBudget) {
                      cbBudget.setValue("");
                      cbBudget.getStore().getProxy().setExtraParam("PROJECTID", record.get("ID"));
                      cbBudget.getStore().load();
                    }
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
              btn.up("FRMinvoice").handler_btsave_click(btn);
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
              btn.up("FRMinvoice").handler_btdelete_click(btn);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
        "-",
        "->",
        {
          xtype: "button",
          text: "Preview",
          pid: "btviewpdf",
          icon: vconfig.getstyle + "icon/pdf.png",
          tooltip: "Show by PDF",
          handler: function (btn) {
            try {
              var FRMinvoice = btn.up("FRMinvoice");
              FRMinvoice.handler_btpdf_click(btn);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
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
      var FRMinvoice = btn.up("FRMinvoice");
      var FRM = FRMinvoice.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.PROJECTID)) {
        COMP.TipToast.msgbox("Error", "Project wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.BUDGET_TYPE)) {
        COMP.TipToast.msgbox("Error", "Budget Type wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.INVOICE_NO)) {
        COMP.TipToast.msgbox("Error", "Invoice No wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.INVOICE_DATE)) {
        COMP.TipToast.msgbox("Error", "Invoice Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.DUE_DATE)) {
        COMP.TipToast.msgbox("Error", "Due Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      var amount = parseFloat(dtval.AMOUNT);
      if (isNaN(amount) || amount <= 0) {
        COMP.TipToast.msgbox("Error", "Amount wajib diisi dan harus lebih dari 0.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.STATUSID)) {
        COMP.TipToast.msgbox("Error", "Status wajib dipilih.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.DESCRIPTION)) {
        COMP.TipToast.msgbox("Error", "Description wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (new Date(dtval.DUE_DATE) < new Date(dtval.INVOICE_DATE)) {
        COMP.TipToast.msgbox("Error", "Due Date tidak boleh lebih kecil dari Invoice Date.", { cls: "danger", delay: 2000 });
        return false;
      }

      return { dtval: dtval };
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btsave_click: function (btn) {
    try {
      var FRMinvoice = btn.up("FRMinvoice");
      var invoice = FRMinvoice.invoice;
      var GRIDinvoice = invoice.query("grid[pid=GRIDinvoice]")[0];

      var vdt = FRMinvoice.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMinvoice.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "invoice/invoice", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMinvoice.close();
              GRIDinvoice.getStore().loadPage(1);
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
      var FRMinvoice = btn.up("FRMinvoice");
      var invoice = FRMinvoice.invoice;
      var GRIDinvoice = invoice.query("grid[pid=GRIDinvoice]")[0];

      var FRM = FRMinvoice.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Invoice ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "invoice/invoice", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMinvoice.close();
              GRIDinvoice.getStore().loadPage(1);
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
      var doHighlight = function () {
        var idx = storeProject.findExact("ID", vheader.PROJECTID);
        if (idx !== -1) {
          gridProject.getSelectionModel().select(idx);
          gridProject.getView().focusRow(idx);
        }
      };
      if (storeProject.isLoaded()) {
        doHighlight();
      } else {
        storeProject.on("load", doHighlight, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  handler_btpdf_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      var params = Ext.encode({
        method: "view_pdf",
        module: "pdf",
        VUSERLOGIN: localStorage.getItem("TDK_USERLOGIN"),
        vdata: Ext.encode(dtval),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "invoice/invoice", params, "POST", localStorage.getItem("TDK_JWT"));
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        try {
          var base64Data = val.pdf;

          var byteCharacters = atob(base64Data);
          var byteArrays = [];

          for (var offset = 0; offset < byteCharacters.length; offset += 512) {
            var slice = byteCharacters.slice(offset, offset + 512);

            var byteNumbers = new Array(slice.length);
            for (var i = 0; i < slice.length; i++) {
              byteNumbers[i] = slice.charCodeAt(i);
            }

            var byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
          }

          var blob = new Blob(byteArrays, { type: "application/pdf" });

          // Buat URL objek untuk blob PDF
          var url = URL.createObjectURL(blob);

          COMP.run.getviewpdf("Invoice " + dtval.INVOICE_NO, url);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
