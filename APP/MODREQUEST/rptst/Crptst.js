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
      var me = this;
      var Mainmodule = me.getView();
      var GRIDmain = Mainmodule.query("grid[pid=GRIDrptst]")[0];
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
      var popup = Ext.create("TDK.MODREQUEST.rptst.FRMrptst");
      var btviewpdf = popup.query("button[pid='btviewpdf']")[0];
      btviewpdf.on("click", this.btviewpdf_click, this);
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var FRMrptst = popup.query("form")[0];
      FRMrptst.getForm().reset();
      FRMrptst.getForm().setValues(vdt);
      FRMrptst.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
        PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
        LAMPIRAN: vdt.LAMPIRAN,
      });
      console.log(vdt);
      
      var tabpanel_FRMrptst = popup.query("tabpanel[pid=tabpanel_FRMrptst]")[0];
      tabpanel_FRMrptst.setActiveItem(0);

      if (vdt.PRCURR === "USD") {
        var TERBILANG = vdt.TERBILANG ? vdt.TERBILANG : COMP.run.getterbilang_usd(vdt.AMOUNT_SETLE);
        var TERBILANG_DIFF = vdt.TERBILANG_DIFF ? vdt.TERBILANG_DIFF : COMP.run.getterbilang_usd(vdt.AMOUNT_DIFF);
      } else {
        var TERBILANG = vdt.TERBILANG ? vdt.TERBILANG : COMP.run.getterbilang_idr_to_usd(vdt.AMOUNT_SETLE);
        var TERBILANG_DIFF = vdt.TERBILANG_DIFF ? vdt.TERBILANG_DIFF : COMP.run.getterbilang_idr_to_usd(vdt.AMOUNT_DIFF);
      }

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue(TERBILANG);

      var field_terbilang_diff = popup.query("field[name=PR_TERBILANG_DIF]")[0];
      field_terbilang_diff.setValue(TERBILANG_DIFF); 

      var GRIDitem = popup.query("grid[pid=GRIDrptst_item]")[0];
      GRIDitem.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
            var vprofile = Ext.decode(TDK_PROFILE)[0];
            var dtval = FRMrptst.getValues(false, false, false, true);
            operation.setParams({
              method: "read_item",
              PRNUMBER: dtval.PRNUMBER,
              DEPTCODE: vprofile.USERDEPT,
            });
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      GRIDitem.getStore().load();

      var GRIDrptst_pr = popup.query("grid[pid=GRIDrptst_pr]")[0];
      GRIDrptst_pr.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
            var vprofile = Ext.decode(TDK_PROFILE)[0];
            var dtval = FRMrptst.getValues(false, false, false, true);
            operation.setParams({
              method: "read_item",
              PRNUMBER: dtval.PRNUMBER,
              DEPTCODE: vprofile.USERDEPT,
            });
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      GRIDrptst_pr.getStore().load();

      return popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDrptst_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var popup = Ext.create("TDK.MODREQUEST.rptst.popup_history");
      var GRID = popup.query("grid[pid='GRIDpopup_history']")[0];
      GRID.getStore().nvdata = rec.data;
      return popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btviewpdf_click: function (cmp) {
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
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
    }
  },
});
