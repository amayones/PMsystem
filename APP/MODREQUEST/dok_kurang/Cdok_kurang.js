Ext.define("TDK.MODREQUEST.dok_kurang.Cdok_kurang", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cdok_kurang",
  init: function (view) {
    this.control({
      // "GRIDdok_kurang button[pid=btnew]": { click: this.btnew_click },
      "dok_kurang button[pid=btrefresh]": { click: this.btrefresh_click },
      "FRMdok_kurang button[pid=btsave_header]": { click: this.btsave_header_click },
      // "FRMdok_kurang button[pid=btdelete]": { click: this.btdelete_click },
      "FRMdok_kurang button[pid=btsearch_vendor]": { click: this.btsearch_vendor_click },
     
    });
    this.listen({
      store: {},
    });
    this.var_global = {
      jwt: localStorage.getItem("TDK_JWT"),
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
  btnew_click: function () {
    try {
      var GRIDdok_kurang = Ext.ComponentQuery.query("GRIDdok_kurang grid[pid=GRIDdok_kurang]")[0];
      var GRIDmain_selection = GRIDdok_kurang.getSelectionModel();
      GRIDmain_selection.deselectAll();

      //var FRMdok_kurang = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
      //FRMdok_kurang.getForm().reset();

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

      COMP.run.getmodulepopup("FRMdok_kurang", "TDK.MODREQUEST.dok_kurang.FRMdok_kurang", mainpanel);
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function () {
    try {
      console.log(1);
      var panel = Ext.ComponentQuery.query("dok_kurang")[0];
      panel.setActiveItem(0);
      var GRID = Ext.ComponentQuery.query("dok_kurang GRIDdok_kurang grid[pid=GRIDdok_kurang]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsave_header_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("dok_kurang FRMdok_kurang")[0];
      var vdt = FRM.getValues(false, false, false, true);
      var params = Ext.encode({
        method: "proses_save_dokumen",
        NOMOR_AJU: vdt.NOMOR_AJU,
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "dok_kurang/dok_kurang", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        console.log(val);
      });
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  itempart_edit_qty: function (cmp, e) {
    try {
      var FRM = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
      var dtval = FRM.getValues(false, false, false, true);

      if (dtval.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Dokumen yang sudah diposting tidak bisa dirubah kembali", { cls: "danger", delay: 3000 });
        e.record.reject();
        return false;
      }

      var val = e.record.data;
      var me = this;

      switch (e.field) {
        case "CURR_AMOUNT":
          e.record.commit();

          break;
        default:
          e.record.commit();
          break;
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsavepr_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
      var GRIDdok_kurang = Ext.ComponentQuery.query("GRIDdok_kurang grid[pid=GRIDdok_kurang]")[0];
      var PR_TERBILANG = Ext.ComponentQuery.query("FRMdok_kurang field[name=PR_TERBILANG]")[0];

      var vdt = FRM.getValues(false, false, false, true);

      vdt.PR_TERBILANG = PR_TERBILANG.getValue();
      vdt.PRDATE = moment(vdt.PRDATE).format("YYYY-MM-DD");
      vdt.PRSUPDUEDATE = moment(vdt.PRSUPDUEDATE).format("YYYY-MM-DD");
      vdt.SETLE_DATE = moment(vdt.SETLE_DATE).format("YYYY-MM-DD");

      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Dokumen yang sudah diposting tidak bisa dirubah kembali", { cls: "danger", delay: 3000 });
        return false;
      }

      var vitem = [];

      var check_gl = [];
      var check_costcenter = [];
      var check_desc = [];
      var check_amount = [];

      var GRIDitem = Ext.ComponentQuery.query("FRMdok_kurang grid[pid=GRIDdok_kurang_sp]")[0];
      GRIDitem.getStore()
        .getDataSource()
        .each(function (record) {
          vitem.push(record.data);

          if (record.data.GL_ACCOUNT === "" || record.data.GL_ACCOUNT === null) {
            check_gl.push(record.data);
          }
          if (record.data.CC_NO === "" || record.data.CC_NO === null) {
            check_costcenter.push(record.data);
          }
          if (record.data.ITEM_DESCRIPTION === "" || record.data.ITEM_DESCRIPTION === null) {
            check_desc.push(record.data);
          }
          if (record.data.CURR_AMOUNT === "" || record.data.CURR_AMOUNT === null || record.data.CURR_AMOUNT === 0) {
            check_amount.push(record.data);
          }
        });

      if (vitem.length === 0) {
        COMP.TipToast.msgbox("Error", "Data input Item belum ada", { cls: "danger", delay: 2000 });
        return false;
      }

      // if (check_gl.length > 0) {
      //   COMP.TipToast.msgbox("Error", "Item GL Account belum ada, periksa kembali", { cls: "danger", delay: 2000 });
      //   return false;
      // }

      // if (check_costcenter.length > 0) {
      //   COMP.TipToast.msgbox("Error", "Item Cost Center belum ada, periksa kembali", { cls: "danger", delay: 2000 });
      //   return false;
      // }

      if (check_desc.length > 0) {
        COMP.TipToast.msgbox("Error", "Item Deskripsi belum ada, periksa kembali", { cls: "danger", delay: 2000 });
        return false;
      }

      // if (check_amount.length > 0) {
      //   COMP.TipToast.msgbox("Error", "Item Amount belum ada, periksa kembali", { cls: "danger", delay: 2000 });
      //   return false;
      // }

      var params = Ext.encode({
        method: "process_data",
        module: vdt.SETLE_NUMBER === "" ? "create" : "update",
        vdata: Ext.encode(vdt),
        vitem: Ext.encode(vitem),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "dok_kurang/dok_kurang", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        console.log(val);
        if (val.success === "true") {
          COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 2000 });
          GRIDdok_kurang.getStore().load();
          var vheader = Ext.decode(val.header, true)[0];
          FRM.getForm().setValues({
            SETLE_NUMBER: vheader.SETLE_NUMBER,
            PRID: vheader.PRID,
            PRSTATUS: vheader.PRSTATUS,
          });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsaveposting_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.SETLE_NUMBER === "" || vdt.SETLE_NUMBER === null) {
        return false;
      }
      if (vdt.PRSTATUS === "POSTING") {
        COMP.TipToast.msgbox("Error", "Dokumen yang sudah diposting tidak bisa dirubah kembali", { cls: "danger", delay: 3000 });
        return false;
      }
      Ext.MessageBox.confirm(
        "Konfirmasi Posting Data",
        "Data yang sudah di Posting tidak bisa dirubah kembali",
        function (button) {
          if (button === "yes") {
            FRM.getForm().setValues({
              POSTING_INFO: "POSTING",
            });
            this.btsavepr_click();
          }
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
      return false;
    }
  },
  btsearch_vendor_click: function (btn) {
    try {
      var me = this;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.dok_kurang.popup_btsupplier", {
        extend: "Ext.window.Window",
        alias: "widget.popup_btsupplier",
        reference: "popup_btsupplier",
        title: "Select Vendor/Supplier",
        modal: true,
        closeAction: "destroy",
        centered: true,
        autoScroll: true,
        width: mainpanel.getWidth() * 0.5,
        height: mainpanel.getHeight() * 0.5,
        layout: { type: "vbox", pack: "start", align: "stretch" },
        bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
        items: [
          {
            xtype: "grid",
            pid: "GRIDpopup_btsupplier",
            emptyText: "No Matching Records",
            autoScroll: true,
            flex: 1,
            plugins: ["filterfield"],
            viewConfig: {
              enableTextSelection: true,
            },
            store: {
              autoLoad: true,
              remoteSort: true,
              remoteFilter: true,
              pageSize: 15,
              proxy: {
                type: "ajax",
                disableCaching: false,
                noCache: false,
                headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                actionMethods: { read: "POST" },
                url: vconfig.service_api + "supplier/suppliers",
                extraParams: {
                  module: "read_data",
                },
                reader: {
                  type: "json",
                  rootProperty: "Rows",
                  totalProperty: "TotalRows",
                  successProperty: "success",
                },
              },
            },
            columns: [
              { header: "KODE", dataIndex: "SUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
              { header: "NAME", dataIndex: "SUPNAME", sortable: true, width: 300, filter: { xtype: "textfield" } },
              { header: "ALAMAT", dataIndex: "SUPADDRESS", sortable: true, flex: 1, filter: { xtype: "textfield" } },
            ],
            bbar: {
              xtype: "pagingtoolbar",
              displayInfo: true,
              displayMsg: "Total Data {2}",
              emptyMsg: "No topics to display",
            },
            listeners: {
              itemdblclick: function (grid, rec) {
                var FRM = Ext.ComponentQuery.query("dok_kurang FRMdok_kurang")[0];
                var popup = Ext.ComponentQuery.query("popup_btsupplier")[0];
                FRM.getForm().setValues({
                  SUPCODE: rec.data.SUPCODE,
                  SUPNAME: rec.data.SUPNAME,
                });
                popup.close();
              },
            },
          },
        ],
      });
      COMP.run.getmodulepopup("popup_btsearch", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  GRIDdok_kurang_itemclick: function (xgrid, rowIndex) {
    try {
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      console.log(vdt);
      var FRMdok = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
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

      var tabpanel_FRMdok_kurang = Ext.ComponentQuery.query("FRMdok_kurang tabpanel[pid=tabpanel_FRMdok_kurang]")[0];
      tabpanel_FRMdok_kurang.setActiveItem(0);

      var field_terbilang = Ext.ComponentQuery.query("FRMdok_kurang field[name=PR_TERBILANG]")[0];
      field_terbilang.setValue("");

      var GRIDitem = Ext.ComponentQuery.query("FRMdok_kurang grid[pid=GRIDdok_kurang_item]")[0];
      GRIDitem.getStore().load();

      var GRIDdok_kurang_sp = Ext.ComponentQuery.query("FRMdok_kurang grid[pid=GRIDdok_kurang_sp]")[0];
      GRIDdok_kurang_sp.getStore().load();
      var GRIDdok_kurang_pr = Ext.ComponentQuery.query("FRMdok_kurang grid[pid=GRIDdok_kurang_pr]")[0];
      GRIDdok_kurang_pr.getStore().load();

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      COMP.run.getmodulepopup("FRMdok_kurang", "TDK.MODREQUEST.dok_kurang.FRMdok_kurang", mainpanel);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btpdf_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("FRMdok_kurang form")[0];
      var dtval = FRM.getValues(false, false, false, true);
      if (dtval.PRNUMBER === "" || dtval.PRNUMBER === null) {
        return false;
      }
      if (dtval.PRSTATUS !== "POSTING") {
        COMP.TipToast.msgbox("Error", "Hanya bisa untuk dokumen yang sudah diposting ", { cls: "danger", delay: 3000 });
        return false;
      }
      var params = Ext.encode({
        method: "view_pdf",
        module: "pdf",
        vdata: Ext.encode(dtval),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "dok_kurang/dok_kurang", params, "POST", me.var_global.jwt);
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

          COMP.run.getviewpdf("Dokumen" + dtval.PRNUMBER, url);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 3000 });
    }
  },
});
