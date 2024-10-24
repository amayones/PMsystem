var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODAPPROVE.mapp_shortage.FRMmapp_shortage", {
  extend: "Ext.window.Window",
  alias: "widget.FRMmapp_shortage",
  reference: "FRMmapp_shortage",
  modal: true,
  title: "Approval Document Settlement",
  closeAction: "destroy",
  centered: true,
  controller: "Cmapp_shortage",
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
                { xtype: "textfield", fieldLabel: "SETTLE NO", name: "SETLE_NUMBER", width: 300, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSTATUS", width: 80, fieldCls: "fieldlock", readOnly: true },
                { xtype: "numberfield", name: "PRID", width: 50, fieldCls: "fieldlock", readOnly: true, value: 0, hidden: true },
                { xtype: "textfield", name: "POSTING_INFO", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true },
              ],
            },

            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldlock", readOnly: true, format: "Y-m-d" },
                { xtype: "tbspacer", width: 10 },
                { xtype: "datefield", fieldLabel: "SETTLE DATE", name: "SETLE_DATE", width: 200, fieldCls: "fieldlock", readOnly: true, format: "Y-m-d" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "CURRENCY", name: "PRCURR", width: 150, fieldCls: "fieldlock", readOnly: true },
                { xtype: "tbspacer", width: 40 },
                { xtype: "currencyfield", fieldLabel: "PR", name: "PRAMOUNT", width: 220, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "currencyfield", fieldLabel: "SETTLEMENT", name: "PRAMOUNT_SETL", width: 220, fieldCls: "fieldlock", readOnly: true },
                { xtype: "currencyfield", fieldLabel: "DIFFERENT", labelWidth: 70, name: "PRAMOUNT_DIFF", width: 190, fieldCls: "fieldlock", readOnly: true },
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
                //
                { xtype: "textfield", fieldLabel: "PR NUMBER", name: "PRNUMBER", width: 300, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "DEPARTMENT", name: "PRDEPTCODE", width: 150, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRDEPTNAME", width: 250, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "LAMPIRAN", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "VENDOR/SUPPLIER", name: "PRSUPCODE", width: 230, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSUPNAME", width: 250, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "PO/INVOICE", name: "PRPOINVOICE", width: 400, fieldCls: "fieldlock", readOnly: true },
              ],
            },
            { xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", width: 500, fieldCls: "fieldlock", readOnly: true },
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
                  click: function () {
                    try {
                      var FRM = Ext.ComponentQuery.query("FRMmapp_shortage form")[0];
                      var vdt = FRM.getValues(false, false, false, true);
                      var nlampiran = vdt.LAMPIRAN ?? "";
                      if (nlampiran !== "") {
                        var timestamp = new Date().getTime();
                        var link_lampiran = vconfig.lampiran + nlampiran + "?" + timestamp;
                        COMP.run.getviewpdf("Dokumen Lampiran", link_lampiran);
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
      xtype: "tabpanel",
      pid: "tabpanel_FRMmapp_shortage",
      flex: 1,
      border: false,
      plain: true,
      items: [
        {
          title: "Settlement Details",
          layout: { type: "vbox", pack: "start", align: "stretch" },
          flex: 1,
          border: false,
          items: [
            {
              xtype: "grid",
              pid: "GRIDmapp_shortage_item",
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
                autoLoad: false,
                remoteSort: false,
                remoteFilter: false,
                pageSize: 0,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "settlement/settlements",
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                    totalProperty: "TotalRows",
                    successProperty: "success",
                  },
                },
                listeners: {
                  beforeload: function (store, operation, eOpts) {
                    try {
                      var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
                      var vprofile = Ext.decode(TDK_PROFILE)[0];
                      var FRM = Ext.ComponentQuery.query("FRMmapp_shortage form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item",
                        PRNUMBER: dtval.PRNUMBER,
                        DEPTCODE: vprofile.USERDEPT,
                      });
                    } catch (ex) {
                      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
              },
              viewConfig: {},
              features: [
                {
                  ftype: "summary",
                  dock: "bottom",
                },
              ],
              plugins: ["filterfield", "gridexporter"],
              columns: [
                { xtype: "rownumberer", width: 40 },
                { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", sortable: true, width: 100, filter: { xtype: "textfield" } },
                { header: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250, filter: { xtype: "textfield" } },
                { header: "COST CENTER", dataIndex: "CC_NO", sortable: true, width: 400, filter: { xtype: "textfield" } },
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
                //
              },
              tbar: [
                //
              ],
            },
          ],
        },
        {
          title: "Payment Request",
          layout: { type: "vbox", pack: "start", align: "stretch" },
          flex: 1,
          border: false,
          items: [
            {
              xtype: "grid",
              pid: "GRIDmapp_shortage_pr",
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
                autoLoad: false,
                remoteSort: false,
                remoteFilter: false,
                pageSize: 0,
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "petty_cash/petty_cashs",
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                    totalProperty: "TotalRows",
                    successProperty: "success",
                  },
                },
                listeners: {
                  beforeload: function (store, operation, eOpts) {
                    try {
                      var FRM = Ext.ComponentQuery.query("FRMmapp_shortage form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item",
                        PRNUMBER: dtval.PRNUMBER,
                      });
                    } catch (ex) {
                      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
              },
              viewConfig: {},
              features: [
                {
                  ftype: "summary",
                  dock: "bottom",
                },
              ],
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
                  renderer: "formatamount",
                  align: "right",
                  sortable: true,
                  width: 150,
                  summaryType: "sum",
                  summaryRenderer: function (value, summaryData, dataIndex) {
                    var val = Ext.util.Format.number(value, "0,000.00/i");
                    return "<span style='font-weight:bold;font-size:11px;'>" + val + "</span>";
                  },
                },
              ],
              tbar: [
                //
              ],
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
        //
        { xtype: "tbspacer", width: 10 },
        "-",
        { xtype: "button", pid: "btapprove", text: "Approve", icon: vconfig.getstyle + "icon/check.png", tooltip: "Approve Settlement", handler: "FRMmapp_shortage_approve_click" },
        { xtype: "button", pid: "btunposting", text: "Revise", icon: vconfig.getstyle + "icon/unlock.png", tooltip: "Revise Settlement", handler: "FRMmapp_shortage_popup_btunposting_click" },
        "-",
        "->",
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF", handler: "btpdf_click" },
      ],
      // other options....
    },
    {
      xtype: "toolbar",
      height: 30,
      dock: "bottom",
      items: [
        //
        { xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "TOTAL", labelWidth: 75, fieldCls: "fieldlock", readOnly: true },
        { xtype: "textfield", name: "PR_TERBILANG_DIFF", flex: 1, fieldLabel: "TOTAL DIFF", labelWidth: 75, fieldCls: "fieldlock", readOnly: true, hidden: true },
      ],
    },
  ],
});
