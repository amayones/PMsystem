var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.rptreceipt.FRMrptreceipt", {
  extend: "Ext.window.Window",
  alias: "widget.FRMrptreceipt",
  reference: "FRMrptreceipt",
  modal: true,
  title: "Dokumen Receipt Voucher",
  closeAction: "destroy",
  centered: true,
  autoScroll: true,
  controller: "Crptreceipt",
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
                { xtype: "textfield", fieldLabel: "SETTLE NO", name: "SETLE_NUMBER", width: 300, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSTATUS", width: 110, fieldCls: "fieldlock", readOnly: true, value: "" },
                { xtype: "numberfield", name: "PRID", width: 50, fieldCls: "fieldlock", readOnly: true, value: 0, hidden: true },
                { xtype: "textfield", name: "POSTING_INFO", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
              ],
            },

            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldlock", readOnly: false, value: "", readOnly: true, format: "Y-m-d" },
                { xtype: "tbspacer", width: 10 },
                { xtype: "datefield", fieldLabel: "SETTLE DATE", name: "SETLE_DATE", width: 200, fieldCls: "fieldlock", readOnly: true, value: new Date(), format: "Y-m-d", minValue: new Date() },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "CURRENCY", name: "PRCURR", width: 150, fieldCls: "fieldlock", readOnly: true },
                { xtype: "tbspacer", width: 40 },
                { xtype: "currencyfield", fieldLabel: "PR", name: "PRAMOUNT", width: 220, fieldCls: "fieldlock", readOnly: true, value: 0 },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "currencyfield", fieldLabel: "SETTLEMENT", name: "AMOUNT_SETLE", width: 220, fieldCls: "fieldlock", readOnly: true, value: 0 },
                { xtype: "currencyfield", fieldLabel: "DIFFERENT", labelWidth: 70, name: "AMOUNT_DIFF", width: 190, fieldCls: "fieldlock", readOnly: true, value: 0 },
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
                { xtype: "textfield", name: "PRDEPTNAME", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "textfield", fieldLabel: "VENDOR/SUPPLIER", name: "PRSUPCODE", width: 230, fieldCls: "fieldlock", readOnly: true },
                { xtype: "textfield", name: "PRSUPNAME", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "PO/INVOICE", name: "PRPOINVOICE", width: 400, fieldCls: "fieldlock", readOnly: true, value: "", maskRe: /[^\s]/ },
              ],
            },
            { xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", width: 500, fieldCls: "fieldlock", readOnly: true, value: "" },
          ],
        },
      ],
    },
    { xtype: "tbspacer", height: 5 },
    {
      xtype: "tabpanel",
      pid: "tabpanel_FRMrptreceipt",
      flex: 1,
      border: false,
      plain: true,
      items: [
        {
          title: "Receipt Voucher",
          layout: { type: "vbox", pack: "start", align: "stretch" },
          flex: 1,
          border: false,
          items: [
            {
              xtype: "grid",
              pid: "GRIDrptreceipt_pr_rv",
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
                  url: vconfig.service_api + "rptreceipt/rptreceipts",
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
                      var FRM = Ext.ComponentQuery.query("FRMrptreceipt form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item",
                        PRNUMBER: dtval.PRNUMBER,
                      });
                    } catch (ex) {
                      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                  datachanged: function (rec) {
                    try {
                      var VTOTAL_SETL = 0;
                      var VDIFF = 0;
                      var PR_TERBILANG = Ext.ComponentQuery.query("FRMrptreceipt field[name=PR_TERBILANG]")[0];
                      var FORM = Ext.ComponentQuery.query("FRMrptreceipt form")[0];
                      var vdt = FORM.getValues(false, false, false, true);

                      Ext.each(rec.data.items, function (item) {
                        var dt = item.data;
                        VTOTAL_SETL = parseFloat(vdt.PRAMOUNT) - parseFloat(dt.CURR_AMOUNT);
                        VDIFF = parseFloat(vdt.PRAMOUNT) - VTOTAL_SETL;
                      });

                      FORM.getForm().setValues({
                        PRAMOUNT_SETL: VTOTAL_SETL,
                        PRAMOUNT_DIFF: parseFloat(vdt.PRAMOUNT) - VTOTAL_SETL,
                      });

                      if (vdt.PRCURR === "IDR") {
                        PR_TERBILANG.setValue(COMP.run.getterbilang_idr_to_usd(VDIFF));
                      } else {
                        PR_TERBILANG.setValue(COMP.run.getterbilang_usd(VDIFF));
                      }
                    } catch (ex) {}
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
              plugins: ["filterfield"],
              columns: [
                { xtype: "rownumberer", width: 40 },
                { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", sortable: true, width: 100 },
                { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250 },
                { text: "COST CENTER", dataIndex: "CC_NO", sortable: true, width: 100 },
                { header: "DESCRIPTION", dataIndex: "ITEM_DESCRIPTION", sortable: true, flex: 1 },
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
              listeners: {},
              tbar: [
                //
                { xtype: "tbspacer", height: 22 },
              ],
            },
          ],
        },
        {
          title: "Settlement Detail",
          layout: { type: "vbox", pack: "start", align: "stretch" },
          flex: 1,
          border: false,
          items: [
            {
              xtype: "grid",
              pid: "GRIDrptreceipt_item",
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
                  url: vconfig.service_api + "rptreceipt/rptreceipts",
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
                      var FRM = Ext.ComponentQuery.query("FRMrptreceipt form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_setle",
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
              plugins: ["filterfield"],
              columns: [
                { xtype: "rownumberer", width: 40 },
                {
                  header: "G/L ACCOUNT",
                  dataIndex: "GL_ACCOUNT",
                  sortable: true,
                  width: 100,
                },
                { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250 },
                {
                  header: "COST CENTER",
                  dataIndex: "CC_NO",
                  sortable: true,
                  width: 120,
                },
                { text: "COST CENTER NAME", dataIndex: "CTNAME", sortable: true, width: 250, hidden: true },
                { header: "DESCRIPTION", dataIndex: "ITEM_DESCRIPTION", sortable: true, flex: 1 },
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
              tbar: [
                //
                // { xtype: "button", text: "Add Part", pid: "btadditem", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Part Item/Material", handler: "btadditem_click" },
                { xtype: "tbspacer", height: 22 },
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
              pid: "GRIDrptreceipt_pr",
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
                  url: vconfig.service_api + "rptreceipt/rptreceipts",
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
                      var FRM = Ext.ComponentQuery.query("FRMrptreceipt form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item_pr",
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
              plugins: ["filterfield"],
              columns: [
                { xtype: "rownumberer", width: 40 },
                { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", sortable: true, width: 100 },
                { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250 },
                { text: "COST CENTER", dataIndex: "CC_NO", sortable: true, width: 100 },
                { header: "DESCRIPTION", dataIndex: "ITEM_DESCRIPTION", sortable: true, flex: 1 },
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

              tbar: [
                //
                { xtype: "tbspacer", height: 22 },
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
        "->",
        {
          xtype: "button",
          pid: "btdownload",
          text: "Download",
          icon: vconfig.getstyle + "icon/Excel.ico",
          tooltip: "Download",
          handler: function (cmp) {
            try {
              //
              var MAINfrm = cmp.up("window");
              var FRM = MAINfrm.query("form")[0];
              var vdt = FRM.getValues(false, false, false, true);
              var params = {
                method: "download_file",
                filter: Ext.encode(vdt),
              };
              var hasil = COMP.run.getservice(vconfig.service_api + "rptreceipt/rptreceipt", params, "POST", localStorage.getItem("TDK_JWT"));
              hasil.then(function (content) {
                var val = Ext.decode(content, true);
                console.log(val);
                if (val.success === "true") {
                  COMP.run.getlinkfile(val.filename);
                } else {
                  COMP.TipToast.toast("Error", val.message, { cls: "danger", delay: 3000 });
                }
              }, this);
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
            }
          },
        },
        "-",
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF", handler: "btpdf_click" },
      ],
    },
    {
      xtype: "toolbar",
      height: 30,
      dock: "bottom",
      items: [
        //
        { xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "TOTAL", labelWidth: 75, value: "", fieldCls: "fieldinput", readOnly: true },
      ],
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
