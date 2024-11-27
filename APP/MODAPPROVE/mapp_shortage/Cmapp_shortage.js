Ext.define("TDK.MODAPPROVE.mapp_shortage.Cmapp_shortage", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmapp_shortage",
  init: function (view) {
    this.control({
      "GRIDmapp_shortage button[pid=btrefresh]": { click: this.btrefresh_click },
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
  btrefresh_click: function (cmp) {
    try {
      var FRMmain = cmp.up("form");
      var GRID = FRMmain.query("grid[pid=GRIDmapp_shortage]")[0];
      GRID.getStore().load();
      GRID.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDmapp_shortage_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODAPPROVE.mapp_shortage.FRMmapp_shortage", {});
      var btapprove = popup.query("button[pid=btapprove]")[0].on("click", this.FRMmapp_shortage_approve_click, this);
      btapprove.gridmain = xgrid.up("grid");
      var btrevise = popup.query("button[pid=btunposting]")[0].on("click", this.FRMmapp_shortage_popup_btunposting_click, this);
      btrevise.gridmain = xgrid.up("grid");
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this);

      var FRMmapp_shortage = popup.query("form")[0];
      FRMmapp_shortage.getForm().reset();
      FRMmapp_shortage.getForm().setValues(vdt);
      FRMmapp_shortage.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
        PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
        LAMPIRAN: vdt.LAMPIRAN,
      });

      var tabpanel_FRMmapp_shortage = popup.query("tabpanel[pid=tabpanel_FRMmapp_shortage]")[0];
      tabpanel_FRMmapp_shortage.setActiveItem(0);

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue(vdt.TERBILANG);
      var field_terbilang_diff = popup.query("field[name=PR_TERBILANG_DIFF]")[0];
      field_terbilang_diff.setValue(vdt.TERBILANG_DIFF);

      var GRIDitem = popup.query("grid[pid=GRIDmapp_shortage_item]")[0];
      GRIDitem.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
            var vprofile = Ext.decode(TDK_PROFILE)[0];
            var dtval = FRMmapp_shortage.getValues(false, false, false, true);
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

      var GRIDmapp_shortage_pr = popup.query("grid[pid=GRIDmapp_shortage_pr]")[0];
      GRIDmapp_shortage_pr.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var dtval = FRMmapp_shortage.getValues(false, false, false, true);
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
      GRIDmapp_shortage_pr.getStore().load();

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

          COMP.run.getviewpdf("Document" + dtval.PRNUMBER, url);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
    }
  },
  FRMmapp_shortage_approve_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var GRIDmain = cmp.gridmain;
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var popup = FRMmain;

      var params = Ext.encode({
        method: "process_data",
        module: "approve_SHORTAGE",
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Approval Settlement Document No: " + vdt.SETLE_NUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_shortage/mapp_shortage", params, "POST", me.var_global.jwt);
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
  FRMbtunposting_click: function (cmp) {
    try {
      var me = this;
      var GRIDmain = cmp.gridmain;
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
      var popup = cmp.popup_shortage;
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
        module: "unposting-st",
        vdata: Ext.encode(dtval),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Revise Document No: " + vdt.PRNUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_shortage/mapp_shortage", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                //
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                GRIDmain.getStore().load();
                FRM.getForm().reset();
                popup_revise.close();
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
  FRMmapp_shortage_popup_btunposting_click: function (btn) {
    try {
      var popup = Ext.create("TDK.MODAPPROVE.mapp_shortage.FRMpopup_revise", {});
      var btrevise = popup.query("button[pid=btunposting]")[0].on("click", this.FRMbtunposting_click, this);
      btrevise.popup_shortage = btn.up("window");
      btrevise.gridmain = btn.gridmain;
      popup.show();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
