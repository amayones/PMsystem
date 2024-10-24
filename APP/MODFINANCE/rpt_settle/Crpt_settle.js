Ext.define("TDK.MODFINANCE.rpt_settle.Crpt_settle", {
  extend: "Ext.app.ViewController",
  alias: "controller.Crpt_settle",
  init: function (view) {
    this.control({
      "GRIDrpt_settle button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var MODmain = me.getView();
      var panel = MODmain;
      panel.setActiveItem(0);
      var GRID = MODmain.query("grid[pid=GRIDrpt_settle]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDrpt_settle_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODFINANCE.rpt_settle.FRMrpt_settle", {});
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this);
      var FRMrpt_settle = popup.query("form")[0];
      FRMrpt_settle.getForm().reset();
      FRMrpt_settle.getForm().setValues(vdt);
      FRMrpt_settle.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
        PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
        LAMPIRAN: vdt.LAMPIRAN,
      });

      var tabpanel_FRMrpt_settle = popup.query("tabpanel[pid=tabpanel_FRMrpt_settle]")[0];
      tabpanel_FRMrpt_settle.setActiveItem(0);

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue(vdt.TERBILANG);

      if (vdt.PRCURR === "IDR") {
        field_terbilang.setValue(COMP.run.getterbilang_idr_to_usd(parseFloat(vdt.AMOUNT_SETLE)));
      } else {
        field_terbilang.setValue(COMP.run.getterbilang_usd(parseFloat(vdt.AMOUNT_SETLE)));
      }

      var GRIDitem = popup.query("grid[pid=GRIDrpt_settle_item]")[0];
      GRIDitem.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var dtval = FRMrpt_settle.getValues(false, false, false, true);
            operation.setParams({
              method: "read_item",
              PRNUMBER: dtval.PRNUMBER,
              DEPTCODE: this.var_global.vprofile.USERDEPT,
            });
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      GRIDitem.getStore().load();

      var GRIDrpt_settle_pr = popup.query("grid[pid=GRIDrpt_settle_pr]")[0];
      GRIDrpt_settle_pr.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var dtval = FRMrpt_settle.getValues(false, false, false, true);
            operation.setParams({
              method: "read_item",
              PRNUMBER: dtval.PRNUMBER,
            });
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      GRIDrpt_settle_pr.getStore().load();

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDrpt_settle_historyclick: function (xgrid, rowIndex, colIndex, e, d, rec) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var vdt = rec.data;
      var me = this;
      var popup = Ext.create("TDK.MODFINANCE.rpt_settle.FRMrpt_settle_history", {});
      var GRIDpopup_history = popup.query("grid[pid=GRIDpopup_history]")[0];
      GRIDpopup_history.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            operation.setParams({
              method: "read_history",
              vdata: Ext.encode(vdt),
            });
          } catch (ex) {
            COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      GRIDpopup_history.getStore().load();

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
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
