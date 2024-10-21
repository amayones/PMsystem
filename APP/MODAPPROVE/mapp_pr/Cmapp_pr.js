Ext.define("TDK.MODAPPROVE.mapp_pr.Cmapp_pr", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmapp_pr",
  init: function (view) {
    this.control({
      "GRIDmapp_pr button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var FRMmain = cmp.up("window");
      var GRIDmain = FRMmain.query("grid[pid=GRIDmapp_pr]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDmapp_pr_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;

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
          //deklarasi popup
          var popup = Ext.create("TDK.MODAPPROVE.mapp_pr.FRMmapp_pr",{});

          var GRIDitem = popup.query("grid[pid=GRIDmapp_pr_item]")[0];
          GRIDitem.getStore().removeAll();
          GRIDitem.getStore().commitChanges();
          var PR_TERBILANG = popup.query("[name=PR_TERBILANG]")[0];
          PR_TERBILANG.setValue("");

          var FRM = popup.query("form")[0];
          FRM.getForm().reset();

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
          // COMP.run.getmodulepopup("FRMmapp_pr", "TDK.MODAPPROVE.mapp_pr.FRMmapp_pr", mainpanel);
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
    }
  },
  // GRIDmapp_pr_itemclick: function (xgrid, rowIndex) {
  //   try {
  //     //
  //     var me = this;
  //     xgrid.getSelectionModel().select(rowIndex);
  //     var vdt = xgrid.getStore().getAt(rowIndex).data;
  //     var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
  //     var FRMmain = Ext.ComponentQuery.query("FRMmapp_pr")[0];
  //     var FRMremove = Ext.ComponentQuery.query("FRMmapp_pr [pid=viewpdf]")[0];
  //     FRMmain.setTitle("Approval Dokumen: " + vdt.PRNUMBER);
  //     FRMmain.remove(FRMremove, true);
  //     FRMmain.add({
  //       xtype: "component",
  //       pid: "viewpdf",
  //       border: true,
  //       frame: true,
  //       flex: 1,
  //       autoEl: {
  //         tag: "iframe",
  //         style: "height: 100%; width: 100%; border: none",
  //         src: "",
  //       },
  //     });
  //     var FRMview = Ext.ComponentQuery.query("FRMmapp_pr [pid=viewpdf]")[0];

  //     FRMview.autoEl.src = "";
  //     var params = Ext.encode({
  //       method: "view_pdf",
  //       module: "pdf",
  //       vdata: Ext.encode(vdt),
  //     });
  //     var hasil = COMP.run.getservice(vconfig.service_api + "mapp_pr/mapp_pr", params, "POST", me.var_global.jwt);
  //     hasil.then(function (content) {
  //       var val = Ext.decode(content, true);

  //       try {
  //         var base64Data = val.pdf;

  //         // Buat blob dari base64 data
  //         var byteCharacters = atob(base64Data);
  //         var byteArrays = [];

  //         for (var offset = 0; offset < byteCharacters.length; offset += 512) {
  //           var slice = byteCharacters.slice(offset, offset + 512);

  //           var byteNumbers = new Array(slice.length);
  //           for (var i = 0; i < slice.length; i++) {
  //             byteNumbers[i] = slice.charCodeAt(i);
  //           }

  //           var byteArray = new Uint8Array(byteNumbers);
  //           byteArrays.push(byteArray);
  //         }

  //         var blob = new Blob(byteArrays, { type: "application/pdf" });

  //         // Buat URL objek untuk blob PDF
  //         var pdfurl = URL.createObjectURL(blob);
  //         console.log(pdfurl);
  //         FRMview.autoEl.src = pdfurl; //+= " ?zoom=100";
  //         COMP.run.getmodulepopup("FRMmapp_pr", "TDK.MODAPPROVE.mapp_pr.FRMmapp_pr", mainpanel);
  //       } catch (ex) {
  //         COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
  //       }
  //     }, this);
  //   } catch (ex) {
  //     COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
  //   }
  //   },
  FRMmapp_pr_approve_click: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var GRIDmain = FRMmain.query("GRIDmapp_pr grid[pid=GRIDmapp_pr]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var popup = Ext.create("TDK.MODAPPROVE.mapp_pr.FRMmapp_pr", {});

      var params = Ext.encode({
        method: "process_data",
        module: "approve_PR",
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Approval PR Document No: " + vdt.PRNUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_pr/mapp_pr", params, "POST", me.var_global.jwt);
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
  btunposting_click: function (btn) {
    try {
      var popup = Ext.define("TDK.MODAPPROVE.mapp_pr.FRMpopup_revise", {
        extend: "Ext.window.Window",
        alias: "widget.FRMpopup_revise",
        reference: "FRMpopup_revise",
        title: "Revise",
        modal: true,
        closeAction: "hide",
        centered: true,
        autoScroll: true,
        controller: "Cmapp_pr",
        width: mainpanel.getWidth() * 0.4,
        height: mainpanel.getHeight() * 0.25,
        layout: { type: "vbox", pack: "start", align: "stretch" },
        bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
        bodyBorder: false,
        items: [
          {
            xtype: "form",
            frame: false,
            border: false,
            bodyPadding: "5 5 5 5",
            fieldDefaults: {
              labelAlign: "left",
              labelWidth: 85,
            },
            items: [
              {
                xtype: "container",
                layout: "hbox",
                margin: "5 5 5 0",
                items: [{ xtype: "textarea", name: "REVISI", fieldLabel: "NOTE", width: 500, labelWidth: 50, fieldCls: "fieldinput", readOnly: false }],
              },
            ],
          },
        ],
        tbar: [
          //
          "-",
          { xtype: "button", pid: "FRMbtunposting", text: "Revise", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Revise PR", handler: "FRMbtunposting_click" },
        ],
      });
      COMP.run.getmodulepopup("FRMpopup_revise", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  FRMbtunposting_click: function () {
    try {
      var me = this;
      var GRIDmain = Ext.ComponentQuery.query("GRIDmapp_pr grid[pid=GRIDmapp_pr]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
      var popup = Ext.ComponentQuery.query("FRMmapp_pr")[0];
      var popup_revise = Ext.ComponentQuery.query("FRMpopup_revise")[0];
      var FRM = Ext.ComponentQuery.query("FRMpopup_revise form")[0];

      var dtval = FRM.getValues(false, false, false, true);
      dtval.PRNUMBER = vdt.PRNUMBER;

      var params = Ext.encode({
        method: "process_data",
        module: "unposting-pr",
        vdata: Ext.encode(dtval),
        vitem: "{}",
      });
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Revise PR Document No: " + vdt.PRNUMBER,
        function (button) {
          if (button === "yes") {
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_pr/mapp_pr", params, "POST", me.var_global.jwt);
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
