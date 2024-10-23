var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.approval_pr.FRMapproval_pr", {
  extend: "Ext.window.Window",
  alias: "widget.FRMapproval_pr",
  reference: "FRMapproval_pr",
  modal: true,
  title: "Approval Document",
  closeAction: "destroy",
  centered: true,
  //y: -110,
  width: mainpanel.getWidth() * 0.98,
  height: mainpanel.getHeight() * 0.98,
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
                { xtype: "textfield", name: "LAMPIRAN", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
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
                  click: function (cmp) {
                    try {
                      var FRMmain = cmp.up("window");
                      var FRM = FRMmain.query("form")[0];
                      var vdt = FRM.getValues(false, false, false, true);
                      var nlampiran = vdt.LAMPIRAN ?? "";
                      if (nlampiran !== "") {
                        var timestamp = new Date().getTime();
                        var link_lampiran = vconfig.lampiran + nlampiran + "?" + timestamp;
                        COMP.run.getviewpdf("Attachment", link_lampiran);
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
      pid: "GRIDapproval_pr_item",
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
      plugins: ["filterfield"],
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
            var me = this;
            console.log(me.getView());

            var VTOTAL_AMOUNT = 0;
            var PRAMOUNT = Ext.ComponentQuery.query("FRMapproval_pr [name=PRAMOUNT]")[0];
            var PR_TERBILANG = Ext.ComponentQuery.query("FRMapproval_pr [name=PR_TERBILANG]")[0];
            var FORM = Ext.ComponentQuery.query("FRMapproval_pr form")[0];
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
        "-",
        { xtype: "button", pid: "btapprove", text: "Approve", icon: vconfig.getstyle + "icon/check.png", tooltip: "Approve PR" },
        { xtype: "button", pid: "btunpostFRMapproval_pr_popup_btunposting_clicking", text: "Revise", icon: vconfig.getstyle + "icon/unlock.png", tooltip: "Revise PR" },
        "-",
        "->",
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF" },
      ],
      // other options....
    },
  ],
});
