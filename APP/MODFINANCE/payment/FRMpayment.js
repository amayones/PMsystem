var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.payment.FRMpayment", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpayment",
  reference: "FRMpayment",
  modal: true,
  title: "Payment",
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
            { xtype: "hiddenfield", name: "INVOICEID" },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "textfield", fieldLabel: "Invoice No", name: "INVOICE_NO", fieldCls: "fieldlock", readOnly: true, width: 200 },
                { xtype: "textfield", fieldLabel: "Project", name: "NAMA_PROJECT", fieldCls: "fieldlock", readOnly: true, flex: 1 },
              ],
            },

            {
              xtype: "container",
              layout: { type: "hbox", align: "stretch" },
              defaults: { margin: "0 5 0 0" },
              items: [
                { xtype: "datefield", fieldLabel: "Payment Date", name: "PAYMENT_DATE", fieldCls: "fieldinput", format: "Y-m-d", width: 200 },
                { xtype: "numberfield", fieldLabel: "Amount", name: "AMOUNT", fieldCls: "fieldinput", minValue: 0.01, decimalPrecision: 2, allowNegative: false, allowExponential: false, value: 0, width: 200 },
                { xtype: "textfield", fieldLabel: "Payment Method", name: "PAYMENT_METHOD", fieldCls: "fieldinput", flex: 1 },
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
          flex: 1,
          layout: { type: "vbox", align: "stretch" },
          title: "Pilih Invoice",
          items: [
            {
              xtype: "grid",
              pid: "GRIDsel_invoice",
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
                  url: vconfig.service_api + "payment/payment",
                  extraParams: { method: "read_invoice" },
                  reader: { type: "json", rootProperty: "Rows" },
                },
              },
              columns: {
                items: [
                  { xtype: "rownumberer", width: 40 },
                  { header: "INVOICE NO", dataIndex: "INVOICE_NO", width: 140 },
                  { header: "PROJECT", dataIndex: "NAMA_PROJECT", flex: 1 },
                  { header: "INVOICE DATE", dataIndex: "INVOICE_DATE", width: 120 },
                  { header: "AMOUNT", dataIndex: "AMOUNT", width: 130, align: "right" },
                  { header: "OUTSTANDING", dataIndex: "OUTSTANDING", width: 130, align: "right" },
                ],
              },
              listeners: {
                itemclick: function (grid, record) {
                  try {
                    var FRMpayment = grid.up("FRMpayment");
                    var FRM = FRMpayment.query("form")[0];
                    FRM.getForm().findField("INVOICEID").setValue(record.get("ID"));
                    FRM.getForm().findField("INVOICE_NO").setValue(record.get("INVOICE_NO"));
                    FRM.getForm().findField("NAMA_PROJECT").setValue(record.get("NAMA_PROJECT"));
                    FRM.getForm().findField("AMOUNT").setValue(record.get("OUTSTANDING"));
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
              btn.up("FRMpayment").handler_btsave_click(btn);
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
              btn.up("FRMpayment").handler_btdelete_click(btn);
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
      var FRMpayment = btn.up("FRMpayment");
      var FRM = FRMpayment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.INVOICEID)) {
        COMP.TipToast.msgbox("Error", "Invoice wajib dipilih dari daftar.", { cls: "danger", delay: 2000 });
        return false;
      }
      if (Ext.isEmpty(dtval.PAYMENT_DATE)) {
        COMP.TipToast.msgbox("Error", "Payment Date wajib diisi.", { cls: "danger", delay: 2000 });
        return false;
      }

      var amount = parseFloat(dtval.AMOUNT);
      if (isNaN(amount) || amount <= 0) {
        COMP.TipToast.msgbox("Error", "Amount wajib diisi dan harus lebih dari 0.", { cls: "danger", delay: 2000 });
        return false;
      }

      if (Ext.isEmpty(dtval.PAYMENT_METHOD)) {
        COMP.TipToast.msgbox("Error", "Payment Method wajib diisi.", { cls: "danger", delay: 2000 });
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
      var FRMpayment = btn.up("FRMpayment");
      var payment = FRMpayment.payment;
      var GRIDpayment = payment.query("grid[pid=GRIDpayment]")[0];

      var vdt = FRMpayment.validasi_save(btn);
      if (vdt === false) return;

      var isEdit = FRMpayment.isEdit === true;

      Ext.MessageBox.confirm(
        "Konfirmasi",
        isEdit ? "Konfirmasi Update Data ?" : "Konfirmasi Simpan Data ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({
            method: isEdit ? "proses_edit" : "proses_insert",
            vdata: Ext.encode(vdt.dtval),
          });

          var hasil = COMP.run.getservice(vconfig.service_api + "payment/payment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMpayment.close();
              GRIDpayment.getStore().loadPage(1);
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
      var FRMpayment = btn.up("FRMpayment");
      var payment = FRMpayment.payment;
      var GRIDpayment = payment.query("grid[pid=GRIDpayment]")[0];

      var FRM = FRMpayment.query("form")[0];
      var dtval = FRM.getValues(false, false, false, false);

      if (Ext.isEmpty(dtval.ID)) {
        COMP.TipToast.msgbox("Error", "Data yang akan dihapus tidak ditemukan.", { cls: "danger", delay: 3000 });
        return;
      }

      Ext.MessageBox.confirm(
        "Konfirmasi",
        "Yakin ingin menghapus data Payment ini ?",
        function (button) {
          if (button !== "yes") return;

          var params = Ext.encode({ method: "proses_delete", ID: dtval.ID });

          var hasil = COMP.run.getservice(vconfig.service_api + "payment/payment", params, "POST", localStorage.getItem("TDK_JWT"));

          hasil.then(function (content) {
            var val = Ext.decode(content, true)[0];
            if (val.success === "true") {
              COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
              FRMpayment.close();
              GRIDpayment.getStore().loadPage(1);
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
      var gridInvoice = me.query("grid[pid=GRIDsel_invoice]")[0];
      var storeInvoice = gridInvoice.getStore();
      var doHighlight = function () {
        var idx = storeInvoice.findExact("ID", vheader.INVOICEID);
        if (idx !== -1) {
          gridInvoice.getSelectionModel().select(idx);
          gridInvoice.getView().focusRow(idx);
        }
      };
      if (storeInvoice.isLoaded()) {
        doHighlight();
      } else {
        storeInvoice.on("load", doHighlight, me, { single: true });
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
