Ext.define("TDK.MODREQUEST.approval_st.Capproval_st", {
    extend: "Ext.app.ViewController",
    alias: "controller.Capproval_st",
    init: function (view) {
      this.control({
        "GRIDapproval_st button[pid=btrefresh]": { click: this.btrefresh_click },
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
          var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_st grid[pid=GRIDapproval_st]")[0];
          GRIDmain.getStore().load();
          GRIDmain.updateLayout();
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
      GRIDapproval_st_itemclick: function (xgrid, rowIndex) {
        try {
          xgrid.getSelectionModel().select(rowIndex);
          var me = this;
          var vdt = xgrid.getStore().getAt(rowIndex).data;
          var FRMapproval_st = Ext.ComponentQuery.query("FRMapproval_st form")[0];
          FRMapproval_st.getForm().reset();
          FRMapproval_st.getForm().setValues(vdt);
          FRMapproval_st.getForm().setValues({
            PRAMOUNT: vdt.AMOUNT_PR,
            PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
            PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
	LAMPIRAN: vdt.LAMPIRAN,
          });
    
          var tabpanel_FRMapproval_st = Ext.ComponentQuery.query("FRMapproval_st tabpanel[pid=tabpanel_FRMapproval_st]")[0];
          tabpanel_FRMapproval_st.setActiveItem(0);
    
          var field_terbilang = Ext.ComponentQuery.query("FRMapproval_st field[name=PR_TERBILANG]")[0];
          field_terbilang.setValue(vdt.TERBILANG);

          var field_terbilang_diff = Ext.ComponentQuery.query("FRMapproval_st field[name=PR_TERBILANG_DIF]")[0];
          field_terbilang_diff.setValue(vdt.TERBILANG_DIF);
    
          var GRIDitem = Ext.ComponentQuery.query("FRMapproval_st grid[pid=GRIDapproval_st_item]")[0];
          GRIDitem.getStore().load();
    
          var GRIDapproval_st_pr = Ext.ComponentQuery.query("FRMapproval_st grid[pid=GRIDapproval_st_pr]")[0];
          GRIDapproval_st_pr.getStore().load();
    
          var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
          COMP.run.getmodulepopup("FRMapproval_st", "TDK.MODREQUEST.approval_st.FRMapproval_st", mainpanel);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
      btpdf_click: function () {
        try {
          var me = this;
          var FRM = Ext.ComponentQuery.query("FRMapproval_st form")[0];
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
    // GRIDapproval_st_itemclick: function (xgrid, rowIndex) {
    //     try {
    //       //
    //       var me = this;
    //       xgrid.getSelectionModel().select(rowIndex);
    //       var vdt = xgrid.getStore().getAt(rowIndex).data;
    //       var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
    //       var FRMmain = Ext.ComponentQuery.query("FRMapproval_st")[0];
    //       var FRMremove = Ext.ComponentQuery.query("FRMapproval_st [pid=viewpdf]")[0];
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
    //       var FRMview = Ext.ComponentQuery.query("FRMapproval_st [pid=viewpdf]")[0];
    
    //       FRMview.autoEl.src = "";
    //       var params = Ext.encode({
    //         method: "view_pdf",
    //         module: "pdf",
    //         vdata: Ext.encode(vdt),
    //       });
    //       var hasil = COMP.run.getservice(vconfig.service_api + "approval_st/approval_st", params, "POST", me.var_global.jwt);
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
    //           COMP.run.getmodulepopup("FRMapproval_st", "TDK.MODREQUEST.approval_st.FRMapproval_st", mainpanel);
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
    //       var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_st grid[pid=GRIDapproval_st]")[0];
    //       var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
    
    //       var popup = Ext.ComponentQuery.query("FRMapproval_st")[0];
    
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
    //             var hasil = COMP.run.getservice(vconfig.service_api + "approval_st/approval_st", params, "POST", me.var_global.jwt);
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
      FRMapproval_st_approve_click: function () {
        try {
          var me = this;
          var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_st grid[pid=GRIDapproval_st]")[0];
          var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
    
          var popup = Ext.ComponentQuery.query("FRMapproval_st")[0];
    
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
                var hasil = COMP.run.getservice(vconfig.service_api + "approval_st/approval_st", params, "POST", me.var_global.jwt);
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
      FRMbtunposting_click: function () {
        try {
          var me = this;
          var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_st grid[pid=GRIDapproval_st]")[0];
          var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
          var popup = Ext.ComponentQuery.query("FRMapproval_st")[0];
          var popup_revise = Ext.ComponentQuery.query("FRMpopup_revise")[0];
          var FRM = Ext.ComponentQuery.query("FRMpopup_revise form")[0];
          
          var dtval = FRM.getValues(false, false, false, true);
          dtval.PRNUMBER = vdt.PRNUMBER;
          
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
                var hasil = COMP.run.getservice(vconfig.service_api + "approval_st/approval_st", params, "POST", me.var_global.jwt);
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
      approval_st_processdata: function (bstatus) {
        try {
          var me = this;
          var GRIDmain = Ext.ComponentQuery.query("GRIDapproval_st grid[pid=GRIDapproval_st]")[0];
          var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
    
          var popup = Ext.ComponentQuery.query("FRMapproval_st")[0];
    
          var params = Ext.encode({
            method: "process_data",
            module: bstatus,
            vdata: Ext.encode(vdt),
            vitem: "{}",
          });
          var hasil = COMP.run.getservice(vconfig.service_api + "approval_st/approval_st", params, "POST", me.var_global.jwt);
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
      FRMapproval_st_popup_btunposting_click: function (btn){
        try{
          var FRM = Ext.ComponentQuery.query("FRMapproval_st form")[0];
          
            var popup = Ext.define("TDK.MODREQUEST.approval_st.FRMpopup_revise", {
              extend: "Ext.window.Window",
              alias:"widget.FRMpopup_revise",
              reference:"FRMpopup_revise",
              title: "Confirmation Revise",
              modal: true,
              closeAction: "hide",
              centered: true,
              autoScroll: true,
              controller: "Capproval_st",
              width: mainpanel.getWidth() * 0.40,
              height: mainpanel.getHeight() * 0.25,
              layout: { type: "vbox", pack: "start", align: "stretch" },
              bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
              bodyBorder: false,
              items:[
                {
                  xtype: "form",
                  frame: false,
                  border: false,
                  bodyPadding: "5 5 5 5",
                  fieldDefaults: {
                    labelAlign: "left",
                    labelWidth: 85,
                  },
                  items:[
                    {
                      xtype: "container",
                      layout: "hbox",
                      margin: "5 5 5 0",
                      items: [
                        { xtype: "textarea", name: "REVISI", fieldLabel: "NOTE", width: 500, labelWidth: 50, fieldCls: "fieldinput", readOnly: false },
                      ],
                    },
                  ],
                },
              ],
              tbar: [
                //
                "-",
                { xtype: "button", pid: "btunposting", text: "Revise", icon: vconfig.getstyle + "icon/unlock.png", tooltip: "Revise st", handler: "FRMbtunposting_click" },
              ],     
            }); 
          COMP.run.getmodulepopup("FRMpopup_revise",popup,this.getView());
        } catch (ex) {
          COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
  });
  