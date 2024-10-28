var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODFINANCE.rpt_pr.FRMrpt_pr", {
  extend: "Ext.window.Window",
  alias: "widget.FRMrpt_pr",
  reference: "FRMrpt_pr",
  modal: true,
  title: "Payment Request Detail",
  closeAction: "destroy",
  centered: true,
  //y: -110,
  width: mainpanel.getWidth() * 0.95,
  height: mainpanel.getHeight() * 0.95,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      layout: { type: "hbox", pack: "start", align: "stretch" },
      border: false,
      frame: false,
      fieldDefaults: {
        labelAlign: "right",
        labelWidth: 100,
        margin: "5 10 0 0",
      },
      items: [
        {
          xtype: "container",
          layout: "vbox",
          items: [
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "PR NUMBER", name: "PRNUMBER", width: 300, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSTATUS", width: 100, fieldCls: "fieldlock", readOnly: true },
                { xtype: "numberfield", name: "PRID", width: 50, fieldCls: "fieldlock", readOnly: true, value: 0, hidden: true },
                { xtype: "textfield", name: "POSTING_INFO", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //{ xtype: "textfield", fieldLabel: "DEPARTMENT", name: "PRDEPTCODE", width: 150, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", fieldLabel: "DEPARTMENT", width: 300, name: "PRDEPTNAME", fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRDEPTCODE", width: 100, fieldCls: "fieldlock", readOnly: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldlock", readOnly: true, format: "Y-m-d" },
                { xtype: "datefield", fieldLabel: "DUE DATE", name: "PRSUPDUEDATE", width: 200, fieldCls: "fieldlock", readOnly: true, format: "Y-m-d" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "CURRENCY", name: "PRCURR", width: 170, fieldCls: "fieldlock", readOnly: true },
                { xtype: "currencyfield", name: "PRAMOUNT", width: 230, fieldCls: "fieldlock", readOnly: true },
              ],
            },
          ],
        },
        {
          xtype: "container",
          layout: "vbox",
          flex: 1,
          items: [
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "VENDOR/SUPPLIER", labelWidth: 130, name: "PRSUPCODE", width: 230, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSUPNAME", width: 250, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "PO/INVOICE", labelWidth: 130, name: "PRPOINVOICE", width: 400, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            { xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", labelWidth: 130, width: 500, fieldCls: "fieldlock", readOnly: true },
            { xtype: "textfield", name: "LAMPIRAN", fieldLabel: "LAMPIRAN", labelWidth: 130, width: 500, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
          ],
        },
        {
          xtype: "panel",
          margin: "5 10 0 5",
          width: 100,
          height: 100,
          border: true,
          frame: true,
          items: [
            {
              xtype: "image",
              pid: "imagePanel",
              src: vconfig.getstyle + "file.webp", // URL gambar akan ditambahkan setelah pencarian
              itemId: "imagePanel",
              bodyPadding: "10 10 10 10",
              width: 64,
              height: 64,
              listeners: {
                el: {
                  click: function (e, el, eOpts) {
                    try {
                      var cmp = Ext.getCmp(el.id);
                      var FRM = cmp.up("window").query("form")[0];
                      var vdt = FRM.getValues(false, false, false, true);
                      var nlampiran = vdt.LAMPIRAN ?? "";
                      if (nlampiran !== "") {
                        var timestamp = new Date().getTime();
                        var link_lampiran = vconfig.lampiran + nlampiran + "?" + timestamp;
                        COMP.run.getviewpdf("Dokumen Lampiran", link_lampiran);
                      } else {
                        COMP.TipToast.msgbox("Error", "Lampiran tidak ditemukan", { cls: "danger", delay: 2000 });
                      }
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
              },
            },
          ],

          listeners: {
            afterlayout: function (cmp) {
              //console.log(vconfig.image_employee);
            },
          },
        },
      ],
    },
    { xtype: "tbspacer", height: 5 },
    {
      xtype: "grid",
      pid: "GRIDrpt_pr_item",
      emptyText: "No Matching Records",
      autoScroll: true,
      flex: 1,
      store: {
        fields: [
          { name: "GL_ACCOUNT", type: "string" },
          { name: "GL_DESCRIPTION", type: "string" },
          { name: "CC_NO", type: "string" },
          { name: "CC_DESCRIPTION", type: "string" },
          { name: "ITEM_DESCRIPTION", type: "string" },
          { name: "CURR_AMOUNT", type: "float" },
        ],
      },
      viewConfig: {},
      plugins: ["filterfield", "gridexporter"],
      columns: [
        { xtype: "rownumberer", width: 40 },
        { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", sortable: true, width: 100, filter: { xtype: "textfield" } },
        { header: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250, filter: { xtype: "textfield" } },
        { header: "COST CENTER", dataIndex: "CC_NO", sortable: true, width: 120, filter: { xtype: "textfield" } },
        { header: "COST CENTER NAME", dataIndex: "CTNAME", sortable: true, width: 250, hidden: true },
        { header: "DESCRIPTION", dataIndex: "ITEM_DESCRIPTION", sortable: true, flex: 1, filter: { xtype: "textfield" } },
        {
          header: "AMOUNT",
          dataIndex: "CURR_AMOUNT",
          align: "right",
          sortable: true,
          width: 150,
          summaryType: "sum",
          renderer: function (value) {
            var text = value === null ? 0 : Ext.util.Format.number(value, "0,000.00/i");
            return text;
          },
          summaryRenderer: function (value, summaryData, dataIndex) {
            var val = Ext.util.Format.number(value, "0,000.00/i");
            return "<span style='font-weight:bold;font-size:11px;'>" + val + "</span>";
          },
        },
      ],
      listeners: {
        datachanged: function (rec) {
          try {
            var VTOTAL_AMOUNT = 0;
            var PRAMOUNT = Ext.ComponentQuery.query("FRMrpt_pr [name=PRAMOUNT]")[0];
            var PR_TERBILANG = Ext.ComponentQuery.query("FRMrpt_pr [name=PR_TERBILANG]")[0];
            var FORM = Ext.ComponentQuery.query("FRMrpt_pr form")[0];
            var vdt = FORM.getValues(false, false, false, true);
            Ext.each(rec.data.items, function (item) {
              var dt = item.data;
              VTOTAL_AMOUNT = VTOTAL_AMOUNT + parseFloat(dt.CURR_AMOUNT);
            });
            PRAMOUNT.setValue(VTOTAL_AMOUNT);
            if (vdt.PRCURR === "IDR") {
              PR_TERBILANG.setValue(COMP.run.getterbilang_idr_to_usd(VTOTAL_AMOUNT));
            } else {
              PR_TERBILANG.setValue(COMP.run.getterbilang_usd(VTOTAL_AMOUNT));
            }
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
      },
      bbar: [
        { xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "TOTAL", labelWidth: 75, fieldCls: "fieldlock", readOnly: true },
        "->",
        //
        { xtype: "tbspacer", width: 10 },
      ],
      tbar: [
        //
      ],
    },
  ],
  dockedItems: [
    {
      xtype: "toolbar",
      height: 30,
      dock: "top",
      items: [
        //
        { xtype: "tbspacer", width: 10 },
        "->",
        {
          xtype: "button",
          pid: "btdownload",
          text: "Download",
          icon: vconfig.getstyle + "icon/Excel.ico",
          tooltip: "Download",
          handler: function (btn) {
            try {
              var popup = btn.up("window");
              var GRID = popup.query("grid")[0];
              var FRM = popup.query("form")[0];
              var dtval = FRM.getValues(false, false, false, true);
              var vdata_file = [];
              GRID.getStore()
                .getDataSource()
                .each(function (record) {
                  vdata_file.push({
                    PRNUMBER: record.data.PRNUMBER,
                    REQUEST_DATE: moment(dtval.PRDATE).format("YYYY-MM-DD"),
                    DEPT: dtval.PRDEPTCODE,
                    DEPTNAME: dtval.PRDEPTNAME,
                    VENDOR: dtval.PRSUPCODE,
                    VENDOR_NAME: dtval.PRSUPNAME,
                    POINVOICE: dtval.PRPOINVOICE,
                    NOTES: dtval.PRREMARK,
                    CC_DESCRIPTION: record.data.CC_DESCRIPTION,
                    CC_NO: record.data.CC_NO,
                    CURR: record.data.CURR,
                    CURR_AMOUNT: record.data.CURR_AMOUNT,
                    GL_ACCOUNT: record.data.GL_ACCOUNT,
                    GL_DESCRIPTION: record.data.GL_DESCRIPTION,
                    ITEM_DESCRIPTION: record.data.ITEM_DESCRIPTION,
                    SEQNO: record.data.SEQNO,
                  });
                });

              var worksheet = XLSX.utils.json_to_sheet(vdata_file);
              var workbook = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
              var cellRef;
              for (cellRef in worksheet) {
                if (worksheet[cellRef].v) {
                  // Jika sel berisi data
                  worksheet[cellRef].s = {
                    // Terapkan gaya
                    font: {
                      name: "Arial",
                      sz: 12,
                      color: { rgb: "000000" },
                    },
                  };
                }
              }

              XLSX.writeFile(workbook, "Payment_request_" + dtval.PRNUMBER + ".xlsx");
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
            }
          },
        },
        "-",
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF" },
      ],
      // other options....
    },
  ],
  listeners: {
    afterlayout: function (cmp) {
      try {
        //
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
