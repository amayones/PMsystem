Ext.define("TDK.MODREQUEST.pettycash.Cpettycash", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cpettycash",
  init: function (view) {
    this.control({
      "GRIDpettycash button[pid=btnew]": { click: this.btnew_click },
      "GRIDpettycash button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var CBODEPARTMENT = Ext.ComponentQuery.query("FRMpettycash combobox[name=CBODEPARTMENT]")[0];
      CBODEPARTMENT.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_click: function () {
    try {
      var me = this;
      var GRIDpettycash = Ext.ComponentQuery.query("GRIDpettycash grid[pid=GRIDpettycash]")[0];
      var GRIDmain_selection = GRIDpettycash.getSelectionModel();
      GRIDmain_selection.deselectAll();
      var FRMpettycash = Ext.ComponentQuery.query("FRMpettycash form")[0];
      FRMpettycash.getForm().reset();

      var CBO_DEPT = Ext.ComponentQuery.query("FRMpettycash combobox[name=CBODEPARTMENT]")[0];
      var STCBO_DEPT = CBO_DEPT.getStore();
      if (STCBO_DEPT.data.length > 0) {
        FRMpettycash.getForm().setValues({
          PRDEPTCODE: STCBO_DEPT.getAt(0).data.USERDEPT,
          CBODEPARTMENT: STCBO_DEPT.getAt(0).data.DEPTNAME,
        });
      }

      var GRIDitem = Ext.ComponentQuery.query("FRMpettycash grid[pid=GRIDpettycash_item]")[0];
      GRIDitem.getStore().removeAll();

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

      var params = Ext.encode({
        method: "process_data",
        module: "template",
        vdata: "{}",
        vitem: "{}",
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "pettycash/pettycash", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        GRIDitem.getStore().add(val);
        COMP.run.getmodulepopup("FRMpettycash", "TDK.MODREQUEST.pettycash.FRMpettycash", mainpanel);
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function () {
    try {
      var panel = Ext.ComponentQuery.query("pettycash")[0];
      panel.setActiveItem(0);
      var GRID = Ext.ComponentQuery.query("pettycash GRIDpettycash grid[pid=GRIDpettycash]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsavepr_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var GRIDpettycash = Ext.ComponentQuery.query("GRIDpettycash grid[pid=GRIDpettycash]")[0];
      var fiels_PR_TERBILANG = Ext.ComponentQuery.query("FRMpettycash field[name=PR_TERBILANG]")[0];

      var vdt = FRM.getValues(false, false, false, true);

      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        return false;
      }

      if (vdt.PRSUPCODE === "" || vdt.PRSUPCODE === null) {
        COMP.TipToast.msgbox("Error", "Input Vendor/supplier first", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PRCURR === "" || vdt.PRCURR === null) {
        COMP.TipToast.msgbox("Error", "Input Currency first", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.PRREMARK === "" || vdt.PRREMARK === null) {
        COMP.TipToast.msgbox("Error", "Input Remark first", { cls: "danger", delay: 2000 });
        return false;
      }

      vdt.PR_TERBILANG = fiels_PR_TERBILANG.getValue();
      vdt.PRDATE = moment(vdt.PRDATE).format("YYYY-MM-DD");
      vdt.PRSUPDUEDATE = moment(vdt.PRSUPDUEDATE).format("YYYY-MM-DD");

      var vitem = [];
      var check_gl = [];
      var check_costcenter = [];
      var check_desc = [];
      var check_amount = [];

      var GRIDitem = Ext.ComponentQuery.query("FRMpettycash grid[pid=GRIDpettycash_item]")[0];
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
        COMP.TipToast.msgbox("Error", "Input Data does not exist", { cls: "danger", delay: 2000 });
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
        module: vdt.PRNUMBER === "" ? "create" : "update",
        vdata: Ext.encode(vdt),
        vitem: Ext.encode(vitem),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "pettycash/pettycash", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];

        if (val.success === "true") {
          var vheader = Ext.decode(val.header, true)[0];
          FRM.getForm().setValues({
            PRNUMBER: vheader.PRNUMBER,
            PRID: vheader.PRID,
            PRSTATUS: vheader.PRSTATUS,
          });
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
          GRIDpettycash.getStore().load();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsearch_vendor_click: function (btn) {
    try {
      var me = this;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.pettycash.popup_btsupplier", {
        extend: "Ext.window.Window",
        alias: "widget.popup_btsupplier",
        reference: "popup_btsupplier",
        title: "Select Vendor/Supplier",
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
            pid: "GRIDpopup_btsupplier",
            emptyText: "No Matching Records",
            autoScroll: true,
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
                url: vconfig.service_api + "supplier/suppliers",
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
            columns: [
              { header: "KODE", dataIndex: "SUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "NAME", dataIndex: "SUPNAME", sortable: true, width: 300, filter: { xtype: "textfield" } },
              { header: "ALAMAT", dataIndex: "SUPADDRESS", sortable: true, flex: 1, filter: { xtype: "textfield" } },
            ],
            bbar: {
              xtype: "pagingtoolbar",
              displayInfo: true,
              displayMsg: "Total Data {2}",
              emptyMsg: "No topics to display",
            },
            listeners: {
              itemdblclick: function (grid, rec) {
                var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
                var popup = Ext.ComponentQuery.query("popup_btsupplier")[0];
                FRM.getForm().setValues({
                  PRSUPCODE: rec.data.SUPCODE,
                  PRSUPNAME: rec.data.SUPNAME,
                });
                popup.close();
              },
            },
          },
        ],
      });
      COMP.run.getmodulepopup("popup_btsearch", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_input_click: function (btn) {
    try {
      var FRMpettycash = Ext.ComponentQuery.query("FRMpettycash form")[0];
      FRMpettycash.getForm().reset();
      var GRIDpettycash_item = Ext.ComponentQuery.query("FRMpettycash grid[pid=GRIDpettycash_item]")[0];
      GRIDpettycash_item.getStore().removeAll();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btadditem_click: function () {
    try {
      //
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        return false;
      }
      var GRIDitem = Ext.ComponentQuery.query("FRMpettycash grid[pid=GRIDpettycash_item]")[0];
      GRIDitem.getStore().add({
        ITEM_DESCRIPTION: "",
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDpettycash_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

      var GRIDitem = Ext.ComponentQuery.query("FRMpettycash grid[pid=GRIDpettycash_item]")[0];
      GRIDitem.getStore().removeAll();
      GRIDitem.getStore().commitChanges();
      var PR_TERBILANG = Ext.ComponentQuery.query("FRMpettycash [name=PR_TERBILANG]")[0];
      PR_TERBILANG.setValue("");

      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      FRM.getForm().reset();

      var params = Ext.encode({
        method: "process_data",
        module: "show_data",
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "pettycash/pettycash", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        if (val.success === "true") {
          var vheader = Ext.decode(val.vheader, true)[0];

          FRM.getForm().setValues({
            PRNUMBER: vheader.PRNUMBER,
            PRID: vheader.PRID,
            CBODEPARTMENT: vheader.PRDEPTNAME,
            PRDEPTCODE: vheader.PRDEPTCODE,
            PRSTATUS: vheader.PRSTATUS,
            PRSUPCODE: vheader.PRSUPCODE,
            PRSUPNAME: vheader.PRSUPNAME,
            PRDATE: vheader.PRDATE,
            PRSUPDUEDATE: vheader.PRSUPDUEDATE,
            PRCURR: vheader.PRCURR,
            PRCURR_AMOUNT: vheader.PRCURR_AMOUNT,
            PRPOINVOICE: vheader.PRPOINVOICE,
            PRREMARK: vheader.PRREMARK,
            LAMPIRAN: vheader.LAMPIRAN,
          });
          if (val.vdetail) {
            var vdetail = Ext.decode(val.vdetail, true);
            GRIDitem.getStore().add(vdetail);
          }
          COMP.run.getmodulepopup("FRMpettycash", "TDK.MODREQUEST.pettycash.FRMpettycash", mainpanel);
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 2000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsaveposting_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PRNUMBER === "" || vdt.PRNUMBER === null) {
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
            this.btsavepr_click();
          }
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      return false;
    }
  },
  itempart_edit_qty: function (cmp, e) {
    try {
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        e.record.reject();
        return false;
      } else {
        e.record.commit();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrejectdokumen_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var popup = Ext.ComponentQuery.query("FRMpettycash")[0];
      var GRID = Ext.ComponentQuery.query("GRIDpettycash grid[pid=GRIDpettycash]")[0];
      var vdt = FRM.getValues(false, false, false, true);

      if (vdt.PRNUMBER === "" || vdt.PRNUMBER === null) {
        return false;
      }

      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        return false;
      }

      Ext.MessageBox.confirm(
        "Reject Data",
        "Confirm Reject Dokumen PR " + vdt.PRNUMBER,
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "process_data",
              module: "reject",
              vdata: Ext.encode(vdt),
              vitem: "{}",
            });
            var hasil = COMP.run.getservice(vconfig.service_api + "pettycash/pettycash", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
                GRID.getStore().load();
                popup.close();
              } else {
                popup.close();
                COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
              }
            }, this);
          }
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btpdf_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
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
      var hasil = COMP.run.getservice(vconfig.service_api + "pettycash/pettycash", params, "POST", me.var_global.jwt);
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

          COMP.run.getviewpdf("Document " + dtval.PRNUMBER, url);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 2000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 2000 });
    }
  },
  GRIDpettycash_item_delete_click: function (xgrid, rowIndex) {
    try {
      var FRM = Ext.ComponentQuery.query("FRMpettycash form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Documents cannot be changed once posted", { cls: "danger", delay: 2000 });
        return false;
      }
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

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
  GRIDpettycash_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var vdt = rec.data;
      var me = this;

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.pettycash.popup_history", {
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
                    operation.setParams({
                      method: "read_history",
                      vdata: Ext.encode(vdt),
                    });
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.massage, { cls: "danger", delay: 2000 });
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
      COMP.run.getmodulepopup("popup_btsearch", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
