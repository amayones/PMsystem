Ext.define("TDK.MODFINANCE.paid_shortage.Cpaid_shortage", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cpaid_shortage",
  init: function (view) {
    this.control({
      "GRIDpaid_shortage button[pid=btrefresh]": { click: this.btrefresh_click },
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
  btrefresh_click: function () {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDpaid_shortage grid[pid=GRIDpaid_shortage]")[0];
        GRIDmain.getStore().load();
        GRIDmain.updateLayout();
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    GRIDpaid_shortage_itemclick: function (xgrid, rowIndex) {
      try {
        xgrid.getSelectionModel().select(rowIndex);
        var me = this;
        var vdt = xgrid.getStore().getAt(rowIndex).data;
        var FRMpaid_shortage = Ext.ComponentQuery.query("FRMpaid_shortage form")[0];
        FRMpaid_shortage.getForm().reset();
        FRMpaid_shortage.getForm().setValues(vdt);
        FRMpaid_shortage.getForm().setValues({
          PRAMOUNT: vdt.AMOUNT_PR,
          PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
          PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
          LAMPIRAN: vdt.LAMPIRAN,
        });
  
        var tabpanel_FRMpaid_shortage = Ext.ComponentQuery.query("FRMpaid_shortage tabpanel[pid=tabpanel_FRMpaid_shortage]")[0];
        tabpanel_FRMpaid_shortage.setActiveItem(0);
  
        var field_terbilang = Ext.ComponentQuery.query("FRMpaid_shortage field[name=PR_TERBILANG]")[0];
        field_terbilang.setValue(vdt.TERBILANG);

        var field_terbilang_diff = Ext.ComponentQuery.query("FRMpaid_shortage field[name=PR_TERBILANG_DIF]")[0];
        field_terbilang_diff.setValue(vdt.TERBILANG_DIF);
  
        var GRIDitem = Ext.ComponentQuery.query("FRMpaid_shortage grid[pid=GRIDpaid_shortage_item]")[0];
        GRIDitem.getStore().load();
  
        var GRIDpaid_shortage_pr = Ext.ComponentQuery.query("FRMpaid_shortage grid[pid=GRIDpaid_shortage_pr]")[0];
        GRIDpaid_shortage_pr.getStore().load();
  
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        COMP.run.getmodulepopup("FRMpaid_shortage", "TDK.MODFINANCE.paid_shortage.FRMpaid_shortage", mainpanel);
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btpaid_click: function () {
      try {
        var me = this;
        var GRIDmain = Ext.ComponentQuery.query("GRIDpaid_shortage grid[pid=GRIDpaid_shortage]")[0];
        var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
  
        var popup = Ext.ComponentQuery.query("FRMpaid_shortage")[0];
  
        var params = Ext.encode({
          method: "process_data",
          module: "approve_shortage",
          vdata: Ext.encode(vdt),
          vitem: "{}",
        });
        Ext.MessageBox.confirm(
          "Confirmation",
          "Confirm Paid Shortage Document No: " + vdt.SHORTAGE_NUMBER,
          function (button) {
            if (button === "yes") {
              var hasil = COMP.run.getservice(vconfig.service_api + "paid_shortage/paid_shortage", params, "POST", me.var_global.jwt);
              hasil.then(function (content) {
                var val = Ext.decode(content, true)[0];
                if (val.success === "true") {
                  //
                  COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                  GRIDmain.getStore().load();
                  popup.close();
                } else {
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
        var FRM = Ext.ComponentQuery.query("FRMpaid_shortage form")[0];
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
