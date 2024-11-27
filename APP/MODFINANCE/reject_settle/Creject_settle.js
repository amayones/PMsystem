Ext.define("TDK.MODFINANCE.reject_settle.Creject_settle", {
  extend: "Ext.app.ViewController",
  alias: "controller.Creject_settle",
  init: function (view) {
    this.control({
      "GRIDreject_settle button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var GRIDmain = MODmain.query("grid[pid=GRIDreject_settle]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDreject_settle_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODFINANCE.reject_settle.FRMreject_settle", {});
      popup.query("button[pid=btunposting]")[0].on("click", this.FRMreject_settle_popup_btunposting_click, this);
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this);

      var GRIDitem = popup.query("grid[pid=GRIDreject_settle_item]")[0];
      GRIDitem.getStore().removeAll();
      GRIDitem.getStore().commitChanges();
      var PR_TERBILANG = popup.query("[name=PR_TERBILANG]")[0];
      PR_TERBILANG.setValue("");

      var FRM = popup.query("form")[0];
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

          popup.show();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
    }
  },
  FRMreject_settle_popup_btunposting_click: function (btn) {
    try {
      var popup = Ext.create("TDK.MODFINANCE.reject_settle.FRMpopup_revise", {});
      var btrevise = popup.query("button[pid=btunposting]")[0].on("click", this.FRMbtunposting_click, this);
      btrevise.popup_before = btn.up("window");
      popup.show();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  FRMbtunposting_click: function (cmp) {
    try {
      var me = this;
      var MODmain = me.getView();
      var popup_aproval = cmp.popup_before;
      var GRID = MODmain.query("grid[pid=GRIDreject_settle]")[0];
      var vdt = GRID?.getSelectionModel().getSelection()[0].data;

      var popup_revise = cmp.up("window");
      var FRM = popup_revise.query("form")[0];

      var dtval = FRM.getValues(false, false, false, true);
      dtval.PRNUMBER = vdt.PRNUMBER;
      if (dtval.PRNUMBER === "" || dtval.PRNUMBER === null) {
        return false;
      }
      if (dtval.REVISI === "" || dtval.REVISI === null) {
        COMP.TipToast.msgbox("Error", "Note cannot be empty", { cls: "danger", delay: 3000 });
        return false;
      }
      dtval.REVISI = dtval.REVISI.replace(/"/g, "“").replace(/'/g, "’");

      var params = Ext.encode({
        method: "process_data",
        module: "revise_st",
        vdata: Ext.encode(dtval),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Revise Document No: " + vdt.PRNUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "reject_settle/reject_settle", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                //
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                GRID.getStore().load();
                FRM.getForm().reset();
                popup_revise.close();
                popup_aproval.close();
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
