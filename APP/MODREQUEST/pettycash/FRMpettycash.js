var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.pettycash.FRMpettycash", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpettycash",
  reference: "FRMpettycash",
  modal: true,
  title: "Create Payment Request",
  closeAction: "destroy",
  centered: true,
  // controller: "Cpettycash",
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
                // { xtype: "textfield", name: "PRSTATUS", width: 100, fieldCls: "fieldlock", readOnly: true, value: "OPEN" },
                { xtype: "numberfield", name: "PRID", width: 50, fieldCls: "fieldlock", readOnly: true, value: 0, hidden: true },
                { xtype: "textfield", name: "POSTING_INFO", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: 0 },
                { xtype: "textfield", name: "LAMPIRAN", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //{ xtype: "textfield", fieldLabel: "DEPARTMENT", name: "PRDEPTCODE", width: 150, fieldCls: "fieldlock", readOnly: true },
                {
                  xtype: "combobox",
                  name: "CBODEPARTMENT",
                  fieldLabel: "DEPARTMENT",
                  width: 300,
                  displayField: "DEPTNAME",
                  valueField: "DEPTNAME",
                  fieldCls: "fieldinput",
                  allowBlank: false,
                  queryMode: "local",
                  forceSelection: true,
                  typeAhead: true,
                  minChars: 0,
                  anyMatch: true,
                  store: {
                    autoLoad: false,
                    remoteSort: false,
                    remoteFilter: false,
                    pageSize: 0,
                    fields: ["USERDEPT,DEPTNAME"],
                    proxy: {
                      type: "ajax",
                      disableCaching: false,
                      noCache: false,
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "pettycash/pettycashs",
                      extraParams: {
                        method: "read_department",
                      },
                      reader: {
                        type: "json",
                        rootProperty: "Rows",
                        totalProperty: "TotalRows",
                        successProperty: "success",
                      },
                    },
                  },
                  listeners: {
                    select: function (cmp, rec) {
                      try {
                        var FRM = cmp.up().up().up();
                        FRM.getForm().setValues({
                          PRDEPTCODE: rec.data.USERDEPT,
                        });
                      } catch (ex) {
                        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                      }
                    },
                  },
                },

                { xtype: "textfield", name: "PRDEPTCODE", width: 100, fieldCls: "fieldlock", readOnly: true, value: "" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d", minValue: new Date() },
                { xtype: "datefield", fieldLabel: "DUE DATE", name: "PRSUPDUEDATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d", minValue: new Date() },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                {
                  xtype: "combobox",
                  name: "PRCURR",
                  fieldLabel: "CURRENCY",
                  width: 170,
                  displayField: "DEFCODE",
                  valueField: "DEFCODE",
                  fieldCls: "fieldinput",
                  allowBlank: false,
                  queryMode: "local",
                  forceSelection: true,
                  typeAhead: true,
                  minChars: 0,
                  anyMatch: true,
                  value: "IDR",
                  store: {
                    autoLoad: true,
                    remoteSort: false,
                    remoteFilter: false,
                    pageSize: 0,
                    fields: ["DEFCODE"],
                    proxy: {
                      type: "ajax",
                      disableCaching: false,
                      noCache: false,
                      headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                      actionMethods: { read: "POST" },
                      url: vconfig.service_api + "mcurrency/mcurrencys",
                      extraParams: {
                        module: "read_data",
                      },
                      reader: {
                        type: "json",
                        rootProperty: "Rows",
                        totalProperty: "TotalRows",
                        successProperty: "success",
                      },
                    },
                  },
                },
                { xtype: "currencyfield", name: "PRAMOUNT", width: 230, fieldCls: "fieldlock", readOnly: true, value: 0 },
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
                { xtype: "textfield", name: "PRSUPNAME", width: 250, fieldCls: "fieldlock", readOnly: true, value: "" },
                { xtype: "button", margin: "5 0 0 0", pid: "btsearch_vendor", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search Vendor/Supplier" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                //
                { xtype: "textfield", fieldLabel: "PO/INVOICE", labelWidth: 130, name: "PRPOINVOICE", width: 400, fieldCls: "fieldinput", readOnly: false, value: "", maskRe: /[^\s]/ },
              ],
            },
            { xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", labelWidth: 130, width: 500, fieldCls: "fieldinput", readOnly: false, value: "" },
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
                        COMP.run.getviewpdf("Attachment Document", link_lampiran);
                      } else {
                        COMP.TipToast.msgbox("Error", "Document not found", { cls: "danger", delay: 2000 });
                      }
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },
                },
              },
            },
          ],
          bbar: [
            {
              xtype: "fileuploadfield",
              buttonOnly: true,
              hideLabel: true,
              accept: ".pdf",
              width: 83,
              listeners: {
                change: function (field, value) {
                  try {
                    var npanel = field.up().up();

                    var FRM = npanel.up();

                    var dtval = FRM.getValues(false, false, false, true);
                    if (dtval.PRNUMBER === null || dtval.PRNUMBER === "") {
                      COMP.TipToast.msgbox("Error", "Document Number Not Found..", { cls: "danger", delay: 2000 });
                      return false;
                    }
                    if (value) {
                      var fileExtension = value.split(".").pop().toLowerCase();
                      var allowedExtensions = ["pdf"];
                      if (Ext.Array.contains(allowedExtensions, fileExtension)) {
                        var params = Ext.encode({
                          vdata: dtval,
                        });
                        if (dtval.LAMPIRAN === "") {
                          FRM.getForm().setValues({
                            LAMPIRAN: dtval.PRNUMBER.replace(/\./g, "") + ".pdf",
                          });
                        }
                        COMP.run.uploadfile(vconfig.service_api + "pettycash/pettycash", params, field, localStorage.getItem("TDK_JWT"));
                        COMP.TipToast.msgbox("Success", "Upload File Success", { cls: "success", delay: 2000 });
                      } else {
                        COMP.TipToast.msgbox("Error", "File Does Not Match", { cls: "danger", delay: 2000 });
                      }
                    }
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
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
      pid: "GRIDpettycash_item",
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
        listeners: {
          datachanged: function (rec) {
            try {
              var FRMmain = rec.cmp.up("window");
              if (!FRMmain) return false;
              var VTOTAL_AMOUNT = 0;
              var PRAMOUNT = FRMmain.query("[name=PRAMOUNT]")[0];
              var PR_TERBILANG = FRMmain.query("[name=PR_TERBILANG]")[0];
              var FORM = FRMmain.query("form")[0];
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
      },
      viewConfig: {
        enableTextSelection: true,
      },
      plugins: [
        "filterfield",
        {
          ptype: "cellediting",
          clicksToEdit: 1,
        },
      ],
      columns: {
        defaults: {
          sortable: true,
        },
        items: [
          { xtype: "rownumberer", width: 40 },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/delete.ico",
                tooltip: "Cancel item",
                handler: function (xgrid, rowIndex) {
                  try {
                    var FRMmain = xgrid.up("window");
                    var FRM = FRMmain.query("form")[0];
                    var vdt = FRM.getValues(false, false, false, true);
                    if (vdt.PRSTATUS === "POSTING") {
                      COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
                      return false;
                    }
                    xgrid.getSelectionModel().select(rowIndex);
                    var me = this;
                    var vdt = xgrid.getStore().getAt(rowIndex).data;

                    Ext.MessageBox.confirm(
                      "Cancel Data",
                      "Confirm Cancel item ",
                      function (button) {
                        if (button === "yes") {
                          xgrid.getStore().removeAt(rowIndex);
                          xgrid.getStore().commitChanges();
                        }
                      },
                      this
                    );
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            ],
          },
          {
            header: "G/L ACCOUNT",
            dataIndex: "GL_ACCOUNT",

            width: 100,
            editor: {
              xtype: "combobox",
              name: "CBO_GLACCOUNT",
              width: 400,
              displayField: "CGROUP",
              valueField: "CCODE",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              triggerAction: "all",
              minChars: 0,
              anyMatch: true,
              matchFieldWidth: false,
              tpl: Ext.create(
                //
                "Ext.XTemplate",
                '<ul class="x-list-plain">',
                '<tpl for=".">',
                '<li role="option" class="x-boundlist-item">',
                '<div class="combo-item">{CGROUP}</div>',
                "</li>",
                "</tpl>",
                "</ul>"
              ),
              listConfig: {
                getInnerTpl: function () {
                  return '<div class="combo-item">{CGROUP}</div>';
                },
                listeners: {
                  beforeshow: function (picker) {
                    picker.minWidth = picker.up("combobox").getSize().width;
                  },
                },
              },
              store: {
                autoLoad: true,
                remoteSort: false,
                remoteFilter: false,
                pageSize: 0,
                fields: [
                  { name: "CCODE", type: "string" },
                  { name: "CNAME", type: "string" },
                  {
                    name: "CGROUP",
                    type: "string",
                    convert: function (value, record) {
                      return record.get("CCODE") + " - " + record.get("CNAME");
                    },
                  },
                ],
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "mglaccount/mglaccounts",
                  extraParams: {
                    method: "read_data",
                  },
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                    totalProperty: "TotalRows",
                    successProperty: "success",
                  },
                },
              },
              listeners: {
                select: function (cmp, e) {
                  try {
                    var FRMmain = cmp.up("window");
                    var GRIDitem = FRMmain.query("grid[pid=GRIDpettycash_item]")[0];
                    var sm = GRIDitem.getSelectionModel();
                    var rs = sm.getSelection();
                    rs[0].set("GL_ACCOUNT", e.data.CCODE);
                    rs[0].set("GL_DESCRIPTION", e.data.CNAME);
                    rs[0].commit();
                    return true;
                  } catch (ex) {}
                },
              },
            },
          },
          { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", width: 250 },
          {
            header: "COST CENTER",
            dataIndex: "CC_NO",

            width: 120,
            editor: {
              xtype: "combobox",
              name: "CBO_COSTCENTER",
              width: 400,
              displayField: "CTGROUP",
              valueField: "CTCODE",
              fieldCls: "fieldinput",
              allowBlank: false,
              queryMode: "local",
              forceSelection: true,
              typeAhead: true,
              triggerAction: "all",
              minChars: 0,
              anyMatch: true,
              matchFieldWidth: false,
              tpl: Ext.create(
                //
                "Ext.XTemplate",
                '<ul class="x-list-plain">',
                '<tpl for=".">',
                '<li role="option" class="x-boundlist-item">',
                '<div class="combo-item">{CTGROUP}</div>',
                "</li>",
                "</tpl>",
                "</ul>"
              ),
              listConfig: {
                getInnerTpl: function () {
                  return '<div class="combo-item">{CTGROUP}</div>';
                },
                listeners: {
                  beforeshow: function (picker) {
                    picker.minWidth = picker.up("combobox").getSize().width;
                  },
                },
              },
              store: {
                autoLoad: true,
                remoteSort: false,
                remoteFilter: false,
                pageSize: 0,
                fields: [
                  { name: "CTCODE", type: "string" },
                  { name: "CTNAME", type: "string" },
                  {
                    name: "CTGROUP",
                    type: "string",
                    convert: function (value, record) {
                      return record.get("CTCODE") + " - " + record.get("CTNAME");
                    },
                  },
                ],
                proxy: {
                  type: "ajax",
                  disableCaching: false,
                  noCache: false,
                  headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                  actionMethods: { read: "POST" },
                  url: vconfig.service_api + "mcostcenter/mcostcenters",
                  extraParams: {
                    method: "read_data",
                    vdata: "ss",
                  },
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                    totalProperty: "TotalRows",
                    successProperty: "success",
                  },
                },
              },
              listeners: {
                select: function (cmp, e) {
                  try {
                    var FRMmain = cmp.up("window");
                    var GRIDitem = FRMmain.query("grid[pid=GRIDpettycash_item]")[0];
                    var sm = GRIDitem.getSelectionModel();
                    var rs = sm.getSelection();
                    rs[0].set("CC_NO", e.data.CTCODE);
                    rs[0].set("CC_DESCRIPTION", e.data.CTNAME);
                    rs[0].commit();
                    return true;
                  } catch (ex) {}
                },
              },
            },
          },
          { text: "COST CENTER NAME", dataIndex: "CC_DESCRIPTION", width: 250, hidden: true },
          {
            header: "DESCRIPTION",
            dataIndex: "ITEM_DESCRIPTION",

            flex: 1,
            editor: {
              xtype: "textfield",
              margin: "0 0 0 0",
              name: "INPITEM_DESCRIPTION",
              allowBlank: false,
            },
          },
          {
            header: "AMOUNT",
            dataIndex: "CURR_AMOUNT",
            align: "right",

            width: 150,
            summaryType: "sum",
            renderer: function (value) {
              var text = value === null ? 0 : Ext.util.Format.number(value, "0,000.00/i");
              return text;
            },
            summaryRenderer: function (value, summaryData, dataIndex) {
              var val = Ext.util.Format.number(value, "0,000.00/i");
              console.log(val);
              return "<span style='font-weight:bold;font-size:11px;'  >" + val + "</span>";
            },
            editor: {
              xtype: "numberfield",
              margin: "0 0 0 0",
              name: "INPQTY",
              allowBlank: false,
            },
          },
        ],
      },
      listeners: {
        edit: "itempart_edit_qty",
      },
      bbar: [
        { xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "SAYS", labelWidth: 75, value: "", fieldCls: "fieldinput", readOnly: true },
        "->",
        //
        { xtype: "tbspacer", width: 10 },
      ],    
      tbar: [
        //
        { xtype: "button", text: "Add Part", pid: "btadditem", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Part" },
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
        { xtype: "button", text: "New Input", pid: "btnew_input", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input data", hidden: true },
        { xtype: "button", text: "Save", pid: "btsavepr", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save data" },
        { xtype: "button", text: "Posting", pid: "btposting", icon: vconfig.getstyle + "icon/lock.png", tooltip: "Posting data" },
        { xtype: "button", text: "Reject", icon: vconfig.getstyle + "icon/cancel.png", pid: "btdelete", tooltip: "Reject data" },
        "-",
        "->",
        {
          xtype: "button",
          text: "Preview Approval",
          pid: "btview_approval",
          icon: vconfig.getstyle + "icon/paperclip.ico",
          tooltip: "Show View Approval",
          handler: function (cmp) {
            try {
              var FRMmain = cmp.up("window");
              var FRM = FRMmain.query("form")[0];
              var dtval = FRM.getValues(false, false, false, true);

              if (dtval.PRNUMBER === "" || dtval.PRNUMBER === null) {
                return false;
              }

              var popup = Ext.create("TDK.MODREQUEST.pettycash.FRMview_approval");

              var GRIDview_approval = popup.query("grid[pid=GRIDview_approval]")[0];
              GRIDview_approval.getStore().nvdata = {
                PRNUMBER: dtval.PRNUMBER,
              };
              return popup.show();
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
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
