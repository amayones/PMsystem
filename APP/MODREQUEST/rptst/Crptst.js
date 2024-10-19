Ext.define("TDK.MODREQUEST.rptst.Crptst", {
    extend: "Ext.app.ViewController",
    alias: "controller.Crptst",
    init: function (view) {
      this.control({
        "GRIDrptst button[pid=btrefresh]": { click: this.btrefresh_click },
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
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btrefresh_click: function () {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDrptst grid[pid=GRIDrptst]")[0];
        GRIDmain.getStore().load();
        GRIDmain.updateLayout();
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    GRIDrptst_itemclick: function (xgrid, rowIndex) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var me = this;
        var vdt = xgrid.getStore().getAt(rowIndex).data;
        var FRMrptst = Ext.ComponentQuery.query("FRMrptst form")[0];
        FRMrptst.getForm().reset();
        FRMrptst.getForm().setValues(vdt);
        FRMrptst.getForm().setValues({
          PRAMOUNT: vdt.AMOUNT_PR,
          PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
          PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
          LAMPIRAN: vdt.LAMPIRAN,
        });
  
        var tabpanel_FRMrptst = Ext.ComponentQuery.query("FRMrptst tabpanel[pid=tabpanel_FRMrptst]")[0];
        tabpanel_FRMrptst.setActiveItem(0);
  
        var field_terbilang = Ext.ComponentQuery.query("FRMrptst field[name=PR_TERBILANG]")[0];
        field_terbilang.setValue(vdt.TERBILANG);

        var field_terbilang_diff = Ext.ComponentQuery.query("FRMrptst field[name=PR_TERBILANG_DIF]")[0];
        field_terbilang_diff.setValue(vdt.TERBILANG_DIF);
  
        var GRIDitem = Ext.ComponentQuery.query("FRMrptst grid[pid=GRIDrptst_item]")[0];
        GRIDitem.getStore().load();
  
        var GRIDrptst_pr = Ext.ComponentQuery.query("FRMrptst grid[pid=GRIDrptst_pr]")[0];
        GRIDrptst_pr.getStore().load();
  
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        COMP.run.getmodulepopup("FRMrptst", "TDK.MODREQUEST.rptst.FRMrptst", mainpanel);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    GRIDrptst_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var vdt = rec.data;
        var me = this;
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        var popup = Ext.define("TDK.MODREQUEST.rptst.popup_history", {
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
                      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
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
    btpdf_click: function () {
      try {
        var me = this;
        var FRM = Ext.ComponentQuery.query("FRMrptst form")[0];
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
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
          }
        }, this);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      }
    }, 
  });
  