Ext.define("TDK.MODFINANCE.rpt_receipt.Crpt_receipt", {
    extend: "Ext.app.ViewController",
    alias: "controller.Crpt_receipt",
    init: function (view) {
      this.control({
        "GRIDrpt_receipt button[pid=btrefresh]": { click: this.btrefresh_click },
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
        var panel = Ext.ComponentQuery.query("rpt_receipt")[0];
        panel.setActiveItem(0);
        var GRID = Ext.ComponentQuery.query("rpt_receipt GRIDrpt_receipt grid[pid=GRIDrpt_receipt]")[0];
        GRID.getStore().load();
      } catch (ex) {
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    GRIDrpt_receipt_itemclick: function (xgrid, rowIndex) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var me = this;
        var vdt = xgrid.getStore().getAt(rowIndex).data;
        console.log(vdt);
        var FRMdok = Ext.ComponentQuery.query("FRMrpt_receipt form")[0];
        FRMdok.getForm().reset();
        var params = Ext.encode({
          method: "process_data",
          module: "show_data",
          vdata: Ext.encode(vdt),
          vitem: "{}",
        });
        FRMdok.getForm().setValues(vdt);
        FRMdok.getForm().setValues({
          PRAMOUNT: vdt.AMOUNT_PR,
          LAMPIRAN: vdt.LAMPIRAN,
        });
  
        var tabpanel_FRMrpt_receipt = Ext.ComponentQuery.query("FRMrpt_receipt tabpanel[pid=tabpanel_FRMrpt_receipt]")[0];
        tabpanel_FRMrpt_receipt.setActiveItem(0);
  
        var field_terbilang = Ext.ComponentQuery.query("FRMrpt_receipt field[name=PR_TERBILANG]")[0];
        field_terbilang.setValue("");
   
        var GRIDrpt_receipt_pr_rv = Ext.ComponentQuery.query("FRMrpt_receipt grid[pid=GRIDrpt_receipt_pr_rv]")[0];
        GRIDrpt_receipt_pr_rv.getStore().load();
        
        var GRIDitem = Ext.ComponentQuery.query("FRMrpt_receipt grid[pid=GRIDrpt_receipt_item]")[0];
        GRIDitem.getStore().load();
        
        var GRIDrpt_receipt_pr = Ext.ComponentQuery.query("FRMrpt_receipt grid[pid=GRIDrpt_receipt_pr]")[0];
        GRIDrpt_receipt_pr.getStore().load();
  
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        COMP.run.getmodulepopup("FRMrpt_receipt", "TDK.MODFINANCE.rpt_receipt.FRMrpt_receipt", mainpanel);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btpdf_click: function () {
      try {
        var me = this;
        var FRM = Ext.ComponentQuery.query("FRMrpt_receipt form")[0];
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
        var hasil = COMP.run.getservice(vconfig.service_api + "dok_lebih/dok_lebih", params, "POST", me.var_global.jwt);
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
  