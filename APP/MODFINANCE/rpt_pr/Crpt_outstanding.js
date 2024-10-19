Ext.define("TDK.MODFINANCE.rpt_outstanding.Crpt_outstanding", {
    extend: "Ext.app.ViewController",
    alias: "controller.Crpt_outstanding",
    init: function (view) {
      this.control({
        "GRIDrpt_outstanding button[pid=btrefresh]": { click: this.btrefresh_click },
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
        console.log(1);
        var panel = Ext.ComponentQuery.query("rpt_outstanding")[0];
        panel.setActiveItem(0);
        var GRID = Ext.ComponentQuery.query("rpt_outstanding GRIDrpt_outstanding grid[pid=GRIDrpt_outstanding]")[0];
        GRID.getStore().load();
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    GRIDrpt_outstanding_itemclick: function (xgrid, rowIndex) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var me = this;
        var vdt = xgrid.getStore().getAt(rowIndex).data;
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
  
        var GRIDitem = Ext.ComponentQuery.query("FRMrpt_outstanding grid[pid=GRIDrpt_outstanding_item]")[0];
        GRIDitem.getStore().removeAll();
        GRIDitem.getStore().commitChanges();
        var PR_TERBILANG = Ext.ComponentQuery.query("FRMrpt_outstanding [name=PR_TERBILANG]")[0];
        PR_TERBILANG.setValue("");
  
        var FRM = Ext.ComponentQuery.query("FRMrpt_outstanding form")[0];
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
              PRDEPTNAME: vheader.PRDEPTNAME,
              PRDEPTCODE: vheader.PRDEPTCODE,
              PRSTATUS: vheader.PRSTATUS,
              PRSUPCODE: vheader.PRSUPCODE,
              PRSUPNAME: vheader.PRSUPNAME,
              PRDATE: vheader.PRDATE,
              PRSUPDUEDATE: vheader.PRSUPDUEDATE,
              PRCURR: vheader.PRCURR,
              PRAMOUNT: vheader.PRAMOUNT,
              PRPOINVOICE: vheader.PRPOINVOICE,
              PRREMARK: vheader.PRREMARK,
              LAMPIRAN: vheader.LAMPIRAN,
            });
            if (val.vdetail) {
              var vdetail = Ext.decode(val.vdetail, true);
              GRIDitem.getStore().add(vdetail);
            }

            PR_TERBILANG.setValue(vheader.TERBILANG);
  
            COMP.run.getmodulepopup("FRMrpt_outstanding", "TDK.MODFINANCE.rpt_outstanding.FRMrpt_outstanding", mainpanel);
          } else {
            COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
          }
        }, this);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      }
    },
    GRIDrpt_outstanding_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var vdt = rec.data;
        var me = this;
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        var popup = Ext.define("TDK.MODREQUEST.rptpr.popup_history", {
          extend: "Ext.window.Window",
          alias: "widget.popup_history",
          reference: "popup_history",
          title: "Document History",
          modal: true,
          closeAction: "destroy",
          centered: true,
          autoScroll: true,
          width: mainpanel.getWidth() * 0.8,
          height: mainpanel.getHeight() * 0.7,
          layout: { type: "vbox", pack: "start", align: "stretch" },
          bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
          items: [
            {
              xtype: "grid",
              pid: "GRIDpopup_history",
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
                  url: vconfig.service_api + "rpt_pr/rpt_prs",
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
                { header: "SYSCREATEUSER", dataIndex: "SYSCREATEUSER", sortable: true, flex: 1, filter: { xtype: "textfield" } },
                { header: "SYSCREATEDATE", dataIndex: "SYSCREATEDATE", sortable: true, flex: 1, filter: { xtype: "textfield" } },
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
        var FRM = Ext.ComponentQuery.query("FRMrpt_outstanding form")[0];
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
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
          }
        }, this);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      }
    },
  });
  