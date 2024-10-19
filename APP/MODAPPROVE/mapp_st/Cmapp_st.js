Ext.define("TDK.MODAPPROVE.mapp_st.Cmapp_st", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmapp_st",
  init: function (view) {
    this.control({
      "GRIDmapp_st button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var GRIDmain = Ext.ComponentQuery.query("GRIDmapp_st grid[pid=GRIDmapp_st]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDmapp_st_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var FRMmapp_st = Ext.ComponentQuery.query("FRMmapp_st form")[0];
      FRMmapp_st.getForm().reset();
      FRMmapp_st.getForm().setValues(vdt);
      FRMmapp_st.getForm().setValues({
        PRAMOUNT: vdt.AMOUNT_PR,
        PRAMOUNT_SETL: vdt.AMOUNT_SETLE,
        PRAMOUNT_DIFF: vdt.AMOUNT_DIFF,
        LAMPIRAN: vdt.LAMPIRAN,
      });

      var tabpanel_FRMmapp_st = Ext.ComponentQuery.query("FRMmapp_st tabpanel[pid=tabpanel_FRMmapp_st]")[0];
      tabpanel_FRMmapp_st.setActiveItem(0);

      var field_terbilang = Ext.ComponentQuery.query("FRMmapp_st field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue(vdt.TERBILANG);
      var field_terbilang_diff = Ext.ComponentQuery.query("FRMmapp_st field[name=PR_TERBILANG_DIFF]")[0];
      field_terbilang_diff.setValue(vdt.TERBILANG_DIFF);

      var GRIDitem = Ext.ComponentQuery.query("FRMmapp_st grid[pid=GRIDmapp_st_item]")[0];
      GRIDitem.getStore().load();

      var GRIDmapp_st_pr = Ext.ComponentQuery.query("FRMmapp_st grid[pid=GRIDmapp_st_pr]")[0];
      GRIDmapp_st_pr.getStore().load();

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      COMP.run.getmodulepopup("FRMmapp_st", "TDK.MODAPPROVE.mapp_st.FRMmapp_st", mainpanel);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btpdf_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMmapp_st form")[0];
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
  FRMmapp_st_approve_click: function () {
    try {
      var me = this;
      var GRIDmain = Ext.ComponentQuery.query("GRIDmapp_st grid[pid=GRIDmapp_st]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var popup = Ext.ComponentQuery.query("FRMmapp_st")[0];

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
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_st/mapp_st", params, "POST", me.var_global.jwt);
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
      var GRIDmain = Ext.ComponentQuery.query("GRIDmapp_st grid[pid=GRIDmapp_st]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;
      var popup = Ext.ComponentQuery.query("FRMmapp_st")[0];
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
            var hasil = COMP.run.getservice(vconfig.service_api + "mapp_st/mapp_st", params, "POST", me.var_global.jwt);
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
  mapp_st_processdata: function (bstatus) {
    try {
      var me = this;
      var GRIDmain = Ext.ComponentQuery.query("GRIDmapp_st grid[pid=GRIDmapp_st]")[0];
      var vdt = GRIDmain.getSelectionModel().getSelection()[0].data;

      var popup = Ext.ComponentQuery.query("FRMmapp_st")[0];

      var params = Ext.encode({
        method: "process_data",
        module: bstatus,
        vdata: Ext.encode(vdt),
        vitem: "{}",
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "mapp_st/mapp_st", params, "POST", me.var_global.jwt);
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
  FRMmapp_st_popup_btunposting_click: function (btn) {
    try {
      var popup = Ext.define("TDK.MODAPPROVE.mapp_st.FRMpopup_revise", {
        extend: "Ext.window.Window",
        alias: "widget.FRMpopup_revise",
        reference: "FRMpopup_revise",
        title: "Confirmation Revise",
        modal: true,
        closeAction: "hide",
        centered: true,
        autoScroll: true,
        controller: "Cmapp_st",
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
          { xtype: "button", pid: "btunposting", text: "Revise", icon: vconfig.getstyle + "icon/unlock.png", tooltip: "Revise Settlement", handler: "FRMbtunposting_click" },
        ],
      });
      COMP.run.getmodulepopup("FRMpopup_revise", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
