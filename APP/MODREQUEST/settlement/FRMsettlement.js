var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.settlement.FRMsettlement", {
  extend: "Ext.window.Window",
  alias: "widget.FRMsettlement",
  reference: "FRMsettlement",
  modal: true,
  title: "Create Settlement",
  closeAction: "hide",
  centered: true,
  // controller: "Csettlement",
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
                { xtype: "textfield", name: "PRSTATUS", width: 80, fieldCls: "fieldlock", readOnly: true, value: "" },
                { xtype: "button", margin: "5 0 0 0", pid: "btsearch_pr", icon: vconfig.getstyle + "icon/search.ico", tooltip: "Search PR" },
                { xtype: "numberfield", name: "PRID", width: 50, fieldCls: "fieldlock", readOnly: true, value: 0, hidden: true },
                { xtype: "textfield", name: "POSTING_INFO", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
                { xtype: "textfield", name: "LAMPIRAN", width: 50, fieldCls: "fieldlock", readOnly: true, hidden: true, value: "" },
              ],
            },

            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "datefield", fieldLabel: "REQUEST DATE", name: "PRDATE", width: 200, fieldCls: "fieldlock", readOnly: false, value: "", readOnly: true, format: "Y-m-d" },
                { xtype: "tbspacer", width: 10 },
                { xtype: "datefield", fieldLabel: "SETTLE DATE", name: "SETLE_DATE", width: 200, fieldCls: "fieldinput", readOnly: false, value: new Date(), format: "Y-m-d", minValue: new Date() },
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
                { xtype: "currencyfield", fieldLabel: "SETTLEMENT", name: "PRAMOUNT_SETL", width: 220, fieldCls: "fieldlock", readOnly: true, value: 0 },
                { xtype: "currencyfield", fieldLabel: "DIFFERENT", labelWidth: 70, name: "PRAMOUNT_DIFF", width: 190, fieldCls: "fieldlock", readOnly: true, value: 0 },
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
                { xtype: "textfield", fieldLabel: "PO/INVOICE", name: "PRPOINVOICE", width: 400, fieldCls: "fieldinput", readOnly: false, value: "", maskRe: /[^\s]/ },
              ],
            },
            { xtype: "textfield", name: "PRREMARK", fieldLabel: "REMARK", width: 500, fieldCls: "fieldlock", readOnly: true, value: "" },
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
                    if (dtval.SETLE_NUMBER === null || dtval.SETLE_NUMBER === "") {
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
                        COMP.run.uploadfile(vconfig.service_api + "settlement/settlement/uploadfile", params, field, localStorage.getItem("TDK_JWT"));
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
      xtype: "tabpanel",
      pid: "tabpanel_FRMsettlement",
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
              pid: "GRIDsettlement_item",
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
                      var FRMmain = store.grid.up("window");

                      var FRM = FRMmain.query("form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item",
                        PRNUMBER: dtval.PRNUMBER,
                        DEPTCODE: vprofile.USERDEPT,
                      });
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                    }
                  },

                  datachanged: function (rec) {
                    try {
                      var FRMmain = rec.grid.up("window");
                      var VTOTAL_SETL = 0;
                      var VDIFF = 0;
                      var PR_TERBILANG = FRMmain.query("field[name=PR_TERBILANG]")[0];
                      var PR_TERBILANG_DIF = FRMmain.query("field[name=PR_TERBILANG_DIF]")[0];
                      var FORM = FRMmain.query("form")[0];
                      var vdt = FORM.getValues(false, false, false, true);

                      Ext.each(rec.data.items, function (item) {
                        var dt = item.data;
                        VTOTAL_SETL = VTOTAL_SETL + parseFloat(dt.CURR_AMOUNT);
                        VDIFF = parseFloat(vdt.PRAMOUNT) - VTOTAL_SETL;
                      });

                      FORM.getForm().setValues({
                        PRAMOUNT_SETL: VTOTAL_SETL,
                        PRAMOUNT_DIFF: parseFloat(vdt.PRAMOUNT) - VTOTAL_SETL,
                      });

                      if (VDIFF < 0) {
                        VDIFF = VDIFF * -1;
                      }

                      if (vdt.PRCURR === "IDR") {
                        PR_TERBILANG.setValue(COMP.run.getterbilang_idr_to_usd(VTOTAL_SETL));
                        PR_TERBILANG_DIF.setValue(COMP.run.getterbilang_idr_to_usd(VDIFF));
                      } else {
                        PR_TERBILANG.setValue(COMP.run.getterbilang_usd(VTOTAL_SETL));
                        PR_TERBILANG_DIF.setValue(COMP.run.getterbilang_usd(VDIFF));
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
              plugins: [
                "filterfield",
                {
                  ptype: "cellediting",
                  clicksToEdit: 1,
                },
              ],
              columns: [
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
                      // pid:"GRIDsettlement_item_delete",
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
                          var vdt = xgrid.getStore().getAt(rowIndex).data;

                          Ext.MessageBox.confirm(
                            "Cancel Data",
                            "Confirm Cancel Item ",
                            function (button) {
                              if (button === "yes") {
                                xgrid.getStore().removeAt(rowIndex);
                                xgrid.getStore().commitChanges();
                                COMP.TipToast.msgbox("Success", "Delete item success", { cls: "success", delay: 2000 });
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
                  sortable: true,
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
                          var GRIDitem = FRMmain.query("grid[pid=GRIDsettlement_item]")[0];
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
                { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250 },
                {
                  header: "COST CENTER",
                  dataIndex: "CC_NO",
                  sortable: true,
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
                          var GRIDitem = Ext.ComponentQuery.query("FRMsettlement grid[pid=GRIDsettlement_item]")[0];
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
                { text: "COST CENTER NAME", dataIndex: "CC_DESCRIPTION", sortable: true, width: 250, hidden: true },
                {
                  header: "DESCRIPTION",
                  dataIndex: "ITEM_DESCRIPTION",
                  sortable: true,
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
                  editor: {
                    xtype: "numberfield",
                    margin: "0 0 0 0",
                    name: "INPQTY",
                    allowBlank: false,
                  },
                },
              ],
              listeners: {
                edit: "itempart_edit_qty",
                afterrender: function (grid) {
                  grid.getStore().grid = grid;
                },
              },
              tbar: [
                //
                { xtype: "button", text: "Add Part", pid: "btadditem", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Part" },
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
              pid: "GRIDsettlement_pr",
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
                  url: vconfig.service_api + "pettycash/pettycashs",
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
                      // console.log(store.grid);
                      // var FRMmain = store.grid.up("window");
                      var FRM = Ext.ComponentQuery.query("FRMsettlement form")[0];
                      var dtval = FRM.getValues(false, false, false, true);
                      operation.setParams({
                        method: "read_item",
                        PRNUMBER: dtval.PRNUMBER,
                      });
                    } catch (ex) {
                      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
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
              plugins: [
                "filterfield",
                {
                  ptype: "cellediting",
                  clicksToEdit: 1,
                },
              ],
              columns: [
                { xtype: "rownumberer", width: 40 },
                { header: "G/L ACCOUNT", dataIndex: "GL_ACCOUNT", sortable: true, width: 100 },
                { text: "G/L DESCRIPTION", dataIndex: "GL_DESCRIPTION", sortable: true, width: 250 },
                { text: "COST CENTER", dataIndex: "CC_NO", sortable: true, width: 100 },
                { text: "COST CENTER NAME", dataIndex: "CC_DESCRIPTION", sortable: true, width: 250, hidden: true },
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

              listeners: {
                afterrender: function (grid) {
                  grid.getStore().grid = grid;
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
        //
        { xtype: "tbspacer", width: 10 },
        "-",
        { xtype: "button", text: "New Input", pid: "btnew_input", icon: vconfig.getstyle + "icon/add.png", tooltip: "Input data" },
        { xtype: "button", text: "Save", pid: "btsavepr", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save data" },
        { xtype: "button", text: "Posting", pid: "btposting", icon: vconfig.getstyle + "icon/lock.png", tooltip: "Posting data" },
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

              if (dtval.SETLE_NUMBER === "" || dtval.SETLE_NUMBER === null) {
                return false;
              }

              var popup = Ext.create("TDK.MODREQUEST.settlement.FRMview_approval");

              var GRIDview_approval = popup.query("grid[pid=GRIDview_approval]")[0];
              GRIDview_approval.getStore().nvdata = {
                SETLE_NUMBER: dtval.SETLE_NUMBER,
              };
              return popup.show();
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
        { xtype: "button", text: "Preview", pid: "btviewpdf", icon: vconfig.getstyle + "icon/pdf.png", tooltip: "Show by PDF" },
      ],
    },
    {
      xtype: "toolbar",
      height: 30,
      dock: "bottom",
      items: [
        //
        { xtype: "textfield", name: "PR_TERBILANG", flex: 1, fieldLabel: "SAYS", labelWidth: 75, value: "", fieldCls: "fieldinput", readOnly: true },
        { xtype: "textfield", name: "PR_TERBILANG_DIF", flex: 1, fieldLabel: "DIFFERENT", labelWidth: 75, value: "", fieldCls: "fieldinput", readOnly: true, hidden: true },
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
