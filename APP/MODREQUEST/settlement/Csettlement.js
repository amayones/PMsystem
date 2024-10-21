Ext.define("TDK.MODREQUEST.settlement.Csettlement", {
  extend: "Ext.app.ViewController",
  alias: "controller.Csettlement",
  init: function (view) {
    this.control({
      //
      "GRIDsettlement button[pid=btnew]": { click: this.btnew_click },
    });
    this.listen({
      store: {},
    });
    this.var_global = {
      jwt: localStorage.getItem("TDK_JWT"),
      vprofile: Ext.decode(localStorage.getItem("TDK_PROFILE"))[0],
    };
    this.var_definition = {};
    this.renderpage();
  },
  formatamount: function (value) {
    var text = Ext.util.Format.number(value, "0,000.00/i");
    return text;
  },
  formatqty: function (value) {
    var text = Ext.util.Format.number(value, "0,000/i");
    return text;
  },
  renderpage: function () {
    try {
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_click: function (cmp) {
    try {
      var me = this;
      var GRIDmain = cmp.up().up();

      var GRIDsettlement = GRIDmain.query("grid[pid=GRIDsettlement]")[0];

      var GRIDmain_selection = GRIDsettlement.getSelectionModel();
      GRIDmain_selection.deselectAll();

      var popup = Ext.create("TDK.MODREQUEST.settlement.FRMsettlement", {});

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue("");

      var field_terbilang_diff = popup.query("field[name=PR_TERBILANG_DIF]")[0];
      field_terbilang_diff.setValue("");

      var GRIDitem = popup.query("grid[pid=GRIDsettlement_item]")[0];
      GRIDitem.getStore().removeAll();

      var GRIDsettlement_pr = popup.query("grid[pid=GRIDsettlement_pr]")[0];
      GRIDsettlement_pr.getStore().removeAll();

      var tabpanel_FRMsettlement = popup.query("tabpanel[pid=tabpanel_FRMsettlement]")[0];
      tabpanel_FRMsettlement.setActiveItem(0);

      popup.query("button[pid=btsearch_pr]")[0].on("click", this.btsearch_pr_click, this, { cmp: popup.query("button[pid=btsearch_pr]")[0] });
      popup.query("button[pid=btadditem]")[0].on("click", this.btadditem_click, this, { cmp: popup.query("button[pid=btadditem]")[0] });
      popup.query("button[pid=btnew_input]")[0].on("click", this.btnew_click_click, this, { cmp: popup.query("button[pid=btnew_input]")[0] });
      popup.query("button[pid=btsavepr]")[0].on("click", this.btsavepr_click, this, { cmp: popup.query("button[pid=btsavepr]")[0] });
      popup.query("button[pid=btposting]")[0].on("click", this.btsaveposting_click, this, { cmp: popup.query("button[pid=btposting]")[0] });
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this, { cmp: popup.query("button[pid=btviewpdf]")[0] });

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsearch_pr_click: function (cmp) {
    try {
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.settlement.popup_selectpr", {
        extend: "Ext.window.Window",
        alias: "widget.popup_selectpr",
        reference: "popup_selectpr",
        title: "Select Payment Request",
        modal: true,
        closeAction: "destroy",
        centered: true,
        width: mainpanel.getWidth() * 0.8,
        height: mainpanel.getHeight() * 0.75,
        layout: { type: "hbox", pack: "start", align: "stretch" },
        bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
        bodyPadding: "0 0 0 0",
        items: [
          {
            xtype: "grid",
            pid: "GRIDpopup_selectpr",
            emptyText: "No Matching Records",
            plugins: ["filterfield"],
            flex: 1,
            store: {
              autoLoad: true,
              remoteSort: true,
              remoteFilter: true,
              pageSize: 20,
              fields: [
                { name: "DEPTCODE", type: "string" },
                { name: "DEPTNAME", type: "string" },
                { name: "PARTCODE", type: "string" },
                { name: "PARTNAME", type: "string" },
                { name: "BUDGET_TYPE", type: "string" },
                { name: "BUDGET_COA", type: "string" },
                { name: "RATE_USD", type: "float" },
                { name: "SALDO_USD", type: "float" },
                { name: "SALDO_IDR", type: "float" },
                { name: "HARGA_USD", type: "float" },
                { name: "HARGA_IDR", type: "float" },
                { name: "MAX_QTY", type: "float" },
                { name: "TOTAL_USD", type: "float" },
                { name: "TOTAL_IDR", type: "float" },
                {
                  name: "PARTCOA",
                  type: "string",
                  calculate: function (data) {
                    return data.BUDGET_COA;
                  },
                },
              ],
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
                    operation.setParams({
                      method: "read_pending",
                      DEPTCODE: vprofile.USERDEPT,
                    });
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
              },
            },
            columns: [
              { header: "DEPARTMENT", dataIndex: "PRDEPTNAME", sortable: true, width: 150, filter: { xtype: "textfield" } },
              { header: "DATE", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
              { header: "PRNUMBER", dataIndex: "PRNUMBER", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 200, filter: { xtype: "textfield" } },
              { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },

              { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 80, filter: { xtype: "textfield" } },
              { header: "AMOUNT", dataIndex: "PRAMOUNT", sortable: true, align: "right", renderer: "formatamount", width: 150, filter: { xtype: "textfield" } },
            ],
            bbar: {
              xtype: "pagingtoolbar",
              displayInfo: true,
              displayMsg: "Displaying topics {0} - {1} of {2}",
              emptyMsg: "No topics to display",
            },
            // listeners: {
            //   itemdblClick: "GRIDpopup_selectpr_itemdblclick",
            // },
          },
        ],
      });
      var createPopup = Ext.create(popup);
      var GRID = createPopup.query("grid")[0];
      // grid.on("itemdblclick", function (view, record, item, index, e, eOpts) {
      // });
      // console.log(cmp.up("window"));

      GRID.on("itemdblclick", this.GRIDpopup_selectpr_itemdblclick, this, { cmp: GRID, cmpparent: cmp.up("window") });
      createPopup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDsettlement_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;

      var popup = Ext.create("TDK.MODREQUEST.settlement.FRMsettlement", {});
      var FRMsettlement = popup.query("form")[0];
      // FRMsettlement.getForm().reset();

      var params = Ext.encode({
        method: "process_data",
        module: "show_data",
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      FRMsettlement.getForm().setValues(vdt);
      FRMsettlement.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        LAMPIRAN: vdt.LAMPIRAN,
      });

      var tabpanel_FRMsettlement = popup.query("tabpanel[pid=tabpanel_FRMsettlement]")[0];
      tabpanel_FRMsettlement.setActiveItem(0);

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue("");

      var field_terbilang_diff = popup.query("field[name=PR_TERBILANG_DIF]")[0];
      field_terbilang_diff.setValue("");

      var GRIDitem = popup.query("grid[pid=GRIDsettlement_item]")[0];
      GRIDitem.getStore().load();

      var GRIDsettlement_pr = popup.query("grid[pid=GRIDsettlement_pr]")[0];
      GRIDsettlement_pr.getStore().load();

      // COMP.run.getmodulepopup("FRMsettlement", "TDK.MODREQUEST.settlement.FRMsettlement", mainpanel);
      popup.query("button[pid=btsearch_pr]")[0].on("click", this.btsearch_pr_click, this, { cmp: popup.query("button[pid=btsearch_pr]")[0] });
      popup.query("button[pid=btadditem]")[0].on("click", this.btadditem_click, this, { cmp: popup.query("button[pid=btadditem]")[0] });
      popup.query("button[pid=btnew_input]")[0].on("click", this.btnew_click_click, this, { cmp: popup.query("button[pid=btnew_input]")[0] });
      popup.query("button[pid=btsavepr]")[0].on("click", this.btsavepr_click, this, { cmp: popup.query("button[pid=btsavepr]")[0] });
      popup.query("button[pid=btposting]")[0].on("click", this.btsaveposting_click, this, { cmp: popup.query("button[pid=btposting]")[0] });
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this, { cmp: popup.query("button[pid=btviewpdf]")[0] });

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDpopup_selectpr_itemdblclick: function (grid, rec, item, index, e, eOpts) {
    try {
      var cmp = eOpts.cmp; 
      var cmpparent = eOpts.cmpparent; 
      var popupselector = cmp.up("window");

      var FRMsettlement = cmpparent.query("form")[0];
      FRMsettlement.getForm().reset();
      FRMsettlement.getForm().setValues(rec.data);

      var GRIDsettlement_item = cmpparent.query("grid[pid=GRIDsettlement_item]")[0];
      GRIDsettlement_item.getStore().load();

      var GRIDsettlement_pr = cmpparent.query("grid[pid=GRIDsettlement_pr]")[0];
      GRIDsettlement_pr.getStore().load();

      var tabpanel_FRMsettlement = cmpparent.query("tabpanel[pid=tabpanel_FRMsettlement]")[0];
      tabpanel_FRMsettlement.setActiveItem(0);

      var popup = popupselector;
      popup.close();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btadditem_click: function (cmp) {
    try {
      //
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        return false;
      }
      var GRIDitem = FRMmain.query("grid[pid=GRIDsettlement_item]")[0];
      GRIDitem.getStore().add({
        ITEM_DESCRIPTION: "",
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  // GRIDsettlement_item_delete_click:
  itempart_edit_qty: function (cmp, e) {
    try {
      var me = this;
      var FRMmain = me.getView();
      var FRM = FRMmain.query("form")[0];
      var dtval = FRM.getValues(false, false, false, true);

      if (dtval.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 3000 });
        e.record.reject();
        return false;
      }

      var val = e.record.data;
      var me = this;

      switch (e.field) {
        case "CURR_AMOUNT":
          e.record.commit();

          break;
        default:
          e.record.commit();
          break;
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsavepr_click: function (cmp) {
    try {
      var me = this;
      var MODmain = me.getView();
      var FRMmain = cmp.up("window");

      var FRM = FRMmain.query("form")[0];
      var GRIDsettlement = MODmain.down("GRIDsettlement").query("grid[pid=GRIDsettlement]")[0];
      var PR_TERBILANG = FRMmain.query("field[name=PR_TERBILANG]")[0];
      var PR_TERBILANG_DIF = FRMmain.query("field[name=PR_TERBILANG_DIF]")[0];

      var vdt = FRM.getValues(false, false, false, true);

      vdt.PR_TERBILANG = PR_TERBILANG.getValue();
      vdt.PR_TERBILANG_DIF = PR_TERBILANG_DIF.getValue();
      vdt.PRDATE = moment(vdt.PRDATE).format("YYYY-MM-DD");
      vdt.PRSUPDUEDATE = moment(vdt.PRSUPDUEDATE).format("YYYY-MM-DD");
      vdt.SETLE_DATE = moment(vdt.SETLE_DATE).format("YYYY-MM-DD");

      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 3000 });
        return false;
      }

      if (vdt.PRNUMBER === "" || vdt.PRNUMBER === null) {
        COMP.TipToast.msgbox("Error", "Select Payment Request Document first", { cls: "danger", delay: 3000 });
        return false;
      }

      var vitem = [];

      var check_gl = [];
      var check_costcenter = [];
      var check_desc = [];
      var check_amount = [];

      var GRIDitem = FRMmain.query("grid[pid=GRIDsettlement_item]")[0];
      GRIDitem.getStore()
        .getDataSource()
        .each(function (record) {
          vitem.push(record.data);

          if (record.data.GL_ACCOUNT === "" || record.data.GL_ACCOUNT === null) {
            check_gl.push(record.data);
          }
          if (record.data.CC_NO === "" || record.data.CC_NO === null) {
            check_costcenter.push(record.data);
          }
          if (record.data.ITEM_DESCRIPTION === "" || record.data.ITEM_DESCRIPTION === null) {
            check_desc.push(record.data);
          }
          if (record.data.CURR_AMOUNT === "" || record.data.CURR_AMOUNT === null || record.data.CURR_AMOUNT === 0) {
            check_amount.push(record.data);
          }
        });

      if (vitem.length === 0) {
        COMP.TipToast.msgbox("Error", "Input Data does not exist, please add a Part", { cls: "danger", delay: 2000 });
        return false;
      }

      if (check_gl.length > 0) {
        COMP.TipToast.msgbox("Error", "GL Account Item does not exist, check again", { cls: "danger", delay: 2000 });
        return false;
      }

      if (check_costcenter.length > 0) {
        COMP.TipToast.msgbox("Error", "Cost Center Item does not exist, check again", { cls: "danger", delay: 2000 });
        return false;
      }

      if (check_desc.length > 0) {
        COMP.TipToast.msgbox("Error", "Description Item does not exist, check again", { cls: "danger", delay: 2000 });
        return false;
      }

      if (check_amount.length > 0) {
        COMP.TipToast.msgbox("Error", "Amount Item does not exist, check again", { cls: "danger", delay: 2000 });
        return false;
      }

      var params = Ext.encode({
        method: "process_data",
        module: vdt.SETLE_NUMBER === "" ? "create" : "update",
        vdata: Ext.encode(vdt),
        vitem: Ext.encode(vitem),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "settlement/settlement", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        console.log(val);
        if (val.success === "true") {
          var vheader = Ext.decode(val.header, true)[0];
          FRM.getForm().setValues({
            SETLE_NUMBER: vheader.SETLE_NUMBER,
            PRID: vheader.PRID,
            PRSTATUS: vheader.PRSTATUS,
          });
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
          GRIDsettlement.getStore().load();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsaveposting_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.SETLE_NUMBER === "" || vdt.SETLE_NUMBER === null) {
        return false;
      }
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 3000 });
        return false;
      }
      Ext.MessageBox.confirm(
        "Confirm Posting Data",
        "Data that has been posted cannot be changed again",
        function (button) {
          if (button === "yes") {
            FRM.getForm().setValues({
              POSTING_INFO: "POSTING",
            });
            this.btsavepr_click(cmp);
          }
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      return false;
    }
  },
  btpdf_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      var dtval = FRM.getValues(false, false, false, true);
      if (dtval.PRNUMBER === "" || dtval.PRNUMBER === null) {
        return false;
      }
      if (dtval.PRSTATUS !== "POSTING") {
        COMP.TipToast.msgbox("Error", "Only available for documents that have been posted", { cls: "danger", delay: 3000 });
        return false;
      }
      var params = Ext.encode({
        method: "view_pdf",
        module: "pdf",
        vdata: Ext.encode(dtval),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "settlement/settlement", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        try {
          var base64Data = val.pdf;

          // Buat blob dari base64 data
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

          COMP.run.getviewpdf("Document" + dtval.PRNUMBER, url);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 2000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("panel");
      var GRID = FRMmain.query("grid[pid=GRIDsettlement]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDsettlement_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var vdt = rec.data;
      var me = this;

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.settlement.popup_history", {
        extend: "Ext.window.Window",
        alias: "widget.popup_history",
        reference: "popup_history",
        title: "Document History",
        modal: true,
        closeAction: "destroy",
        centered: true,
        width: mainpanel.getWidth() * 0.8,
        height: mainpanel.getHeight() * 0.7,
        layout: { type: "vbox", pack: "start", align: "stretch" },
        bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
        items: [
          {
            xtype: "grid",
            pid: "GRIDpopup_history",
            emptyText: "No Matching Records",
            flex: 1,
            plugins: ["filterfield"],
            viewConfig: {
              enableTextSelection: true,
            },
            store: {
              autoLoad: true,
              remoteSort: true,
              remoteFilter: true,
              pageSize: 15,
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
                    operation.setParams({
                      method: "read_history",
                      vdata: Ext.encode(vdt),
                    });
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 3000 });
                  }
                },
              },
            },
            columns: [
              { header: "PR NUMBER", dataIndex: "PRNUMBER", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "REMARK", dataIndex: "REMARK", sortable: true, width: 300, filter: { xtype: "textfield" } },
              { header: "CATEGORY", dataIndex: "CATEGORY", sortable: true, flex: 1, filter: { xtype: "textfield" } },
              { header: "CREATE BY", dataIndex: "SYSCREATEUSER", sortable: true, flex: 1, filter: { xtype: "textfield" } },
              { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", sortable: true, flex: 1, filter: { xtype: "textfield" } },
            ],
            bbar: {
              xtype: "pagingtoolbar",
              displayInfo: true,
              displayMsg: "Displaying topics {0} - {1} of {2}",
              emptyMsg: "No topics to display",
            },
            listeners: {
              //
            },
          },
        ],
      });
      var createPopup = Ext.create(popup);
      createPopup.show();
      // COMP.run.getmodulepopup("popup_btsearch", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
