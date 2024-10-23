Ext.define("TDK.MODREQUEST.approval_shortage.Capproval_shortage", {
  extend: "Ext.app.ViewController",
  alias: "controller.Capproval_shortage",
  init: function (view) {
    this.control({
      "GRIDapproval_shortage button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var FRMmain = cmp.up().up();
      var GRIDmain = FRMmain.query("grid[pid=GRIDapproval_shortage]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDapproval_shortage_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODREQUEST.approval_shortage.FRMapproval_shortage", {});
      popup.query("button[pid=btapprove]")[0].on("click", this.FRMapproval_shortage_approve_click, this);
      popup.query("button[pid=btunposting]")[0].on("click", this.FRMapproval_shortage_popup_btunposting_click, this);
      popup.query("button[pid=btviewpdf]")[0].on("click", this.btpdf_click, this);

      var FRMapproval_shortage = popup.query("form")[0];
      FRMapproval_shortage.getForm().reset();
      FRMapproval_shortage.getForm().setValues(vdt);
      FRMapproval_shortage.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
        PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
        LAMPIRAN: vdt.LAMPIRAN,
      });

      var tabpanel_FRMapproval_shortage = popup.query("tabpanel[pid=tabpanel_FRMapproval_shortage]")[0];
      tabpanel_FRMapproval_shortage.setActiveItem(0);

      var field_terbilang = popup.query("field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue(vdt.TERBILANG);

      var field_terbilang_diff = popup.query("field[name=PR_TERBILANG_DIF]")[0];
      field_terbilang_diff.setValue(vdt.TERBILANG_DIF);

      var GRIDitem = popup.query("grid[pid=GRIDapproval_shortage_item]")[0];
      GRIDitem.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
            var vprofile = Ext.decode(TDK_PROFILE)[0];
            var dtval = FRMapproval_shortage.getValues(false, false, false, true);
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

      var GRIDapproval_shortage_pr = popup.query("grid[pid=GRIDapproval_shortage_pr]")[0];
      GRIDapproval_shortage_pr.getStore().on(
        "beforeload",
        function (store, operation, eOpts) {
          try {
            var dtval = FRMapproval_shortage.getValues(false, false, false, true);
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
      GRIDapproval_shortage_pr.getStore().load();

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
  // GRIDapproval_shortage_itemclick: function (xgrid, rowIndex) {
  //     try {
  //       //
  //       var me = this;
  //       xgrid.getSelectionModel().select(rowIndex);
  //       var vdt = xgrid.getStore().getAt(rowIndex).data;
  //       var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
  //       var FRMmain = Ext.ComponentQuery.query("FRMapproval_shortage")[0];
  //       var FRMremove = Ext.ComponentQuery.query("FRMapproval_shortage [pid=viewpdf]")[0];
  //       FRMmain.setTitle("Approval Dokumen: " + vdt.PRNUMBER);
  //       FRMmain.remove(FRMremove, true);
  //       FRMmain.add({
  //         xtype: "component",
  //         pid: "viewpdf",
  //         border: true,
  //         frame: true,
  //         flex: 1,
  //         autoEl: {
  //           tag: "iframe",
  //           style: "height: 100%; width: 100%; border: none",
  //           src: "",
  //         },
  //       });
  //       var FRMview = Ext.ComponentQuery.query("FRMapproval_shortage [pid=viewpdf]")[0];

  //       FRMview.autoEl.src = "";
  //       var params = Ext.encode({
  //         method: "view_pdf",
  //         module: "pdf",
  //         vdata: Ext.encode(vdt),
  //       });
  //       var hasil = COMP.run.getservice(vconfig.service_api + "approval_shortage/approval_shortage", params, "POST", me.var_global.jwt);
  //       hasil.then(function (content) {
  //         var val = Ext.decode(content, true);

  //         try {
  //           var base64Data = val.pdf;

  //           // Buat blob dari base64 data
  //           var byteCharacters = atob(base64Data);
  //           var byteArrays = [];

  //           for (var offset = 0; offset < byteCharacters.length; offset += 512) {
  //             var slice = byteCharacters.slice(offset, offset + 512);

  //             var byteNumbers = new Array(slice.length);
  //             for (var i = 0; i < slice.length; i++) {
  //               byteNumbers[i] = slice.charCodeAt(i);
  //             }

  //             var byteArray = new Uint8Array(byteNumbers);
  //             byteArrays.push(byteArray);
  //           }

  //           var blob = new Blob(byteArrays, { type: "application/pdf" });

  //           // Buat URL objek untuk blob PDF
  //           var pdfurl = URL.createObjectURL(blob);
  //           console.log(pdfurl);
  //           FRMview.autoEl.src = pdfurl; //+= " ?zoom=100";
  //           COMP.run.getmodulepopup("FRMapproval_shortage", "TDK.MODREQUEST.approval_shortage.FRMapproval_shortage", mainpanel);
  //         } catch (ex) {
  //           COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
  //         }
  //       }, this);
  //     } catch (ex) {
  //       COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
  //     }
  //   },
  //   btpdf_click: function () {
  //     try {
  //       var me = this;
  //       var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_shortage grid[pid=GRIDapproval_shortage]")[0];
  //       var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

  //       var popup = Ext.ComponentQuery.query("FRMapproval_shortage")[0];

  //       var params = Ext.encode({
  //         method: "process_data",
  //         module: "approve_PR",
  //         vdata: Ext.encode(vdt),
  //         vitem: "{}",
  //       });
  //       Ext.MessageBox.confirm(
  //         "Confirmation",
  //         "Confirmation Approval PR Document No: " + vdt.PRNUMBER,
  //         function (button) {
  //           if (button === "yes") {
  //             var hasil = COMP.run.getservice(vconfig.service_api + "approval_shortage/approval_shortage", params, "POST", me.var_global.jwt);
  //             hasil.then(function (content) {
  //               var val = Ext.decode(content, true)[0];
  //               if (val.success === "true") {
  //                 //
  //                 COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
  //                 GRIDmain.getStore().load();
  //                 popup.close();
  //               } else {
  //                 COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
  //               }
  //             }, this);
  //           }
  //         },
  //         this
  //       );
  //     } catch (ex) {
  //       COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
  //     }
  //   },
  FRMapproval_shortage_approve_click: function (cmp) {
    try {
      var me = this;
      var MODmain = me.getView();
      var FRMshortage = cmp.up("panel");

      var GRIDmain = MODmain.query("grid[pid=GRIDapproval_shortage]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var params = Ext.encode({
        method: "process_data",
        module: "approve_ST",
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Approval Settlement Document No: " + vdt.SETLE_NUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "approval_shortage/approval_shortage", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                //
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                GRIDmain.getStore().load();
                FRMshortage.close();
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
  FRMbtunposting_click: function (cmp, e, frm) {
    try {
      var me = this;
      var MODmain = me.getView();
      var GRIDmain = MODmain.query("grid[pid=GRIDapproval_shortage]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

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
            var hasil = COMP.run.getservice(vconfig.service_api + "approval_shortage/approval_shortage", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                //
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                GRIDmain.getStore().load();
                FRM.getForm().reset();
                popup_revise.close();
                frm.frmapproval.close();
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
  approval_shortage_processdata: function (bstatus) {
    try {
      var me = this;
      var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_shortage grid[pid=GRIDapproval_shortage]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var popup = Ext.ComponentQuery.query("FRMapproval_shortage")[0];

      var params = Ext.encode({
        method: "process_data",
        module: bstatus,
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "approval_shortage/approval_shortage", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        if (val.success === "true") {
          //
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
          GRIDmain.getStore().load();
          popup.close();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  FRMapproval_shortage_popup_btunposting_click: function (btn) {
    try {
      var popup = Ext.create("TDK.MODREQUEST.approval_shortage.FRMpopup_revise");
      popup.query("button[pid=btunposting]")[0].on("click", this.FRMbtunposting_click, this, { frmapproval: btn.up("window") });

      popup.show();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
