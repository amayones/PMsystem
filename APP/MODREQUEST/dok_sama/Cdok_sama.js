Ext.define("TDK.MODREQUEST.dok_sama.Cdok_sama", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cdok_sama",
  init: function (view) {
    this.control({
      "GRIDdok_sama button[pid=btnew]": { click: this.btnew_click },
      "dok_sama button[pid=btrefresh]": { click: this.btrefresh_click },
      "FRMdok_sama button[pid=btsave_header]": { click: this.btsave_header_click },
      "FRMdok_sama button[pid=btdelete]": { click: this.btdelete_click },
      "FRMdok_sama button[pid=btsearch_vendor]": { click: this.btsearch_vendor_click },
      "FRMdok_sama button[pid=btnewitem]": { click: this.btnewitem_click },
      "FRMdok_sama button[pid=btadditem]": { click: this.btadditem_click },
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
      var GRIDdok_sama = Ext.ComponentQuery.query("GRIDdok_sama grid[pid=GRIDdok_sama]")[0];
      var GRIDmain_selection = GRIDdok_sama.getSelectionModel();
      GRIDmain_selection.deselectAll();

      //var FRMdok_sama = Ext.ComponentQuery.query("FRMdok_sama form")[0];
      //FRMdok_sama.getForm().reset();

      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

      COMP.run.getmodulepopup("FRMdok_sama", "TDK.MODREQUEST.dok_sama.FRMdok_sama", mainpanel);
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function () {
    try {
      console.log(1);
      var panel = Ext.ComponentQuery.query("dok_sama")[0];
      panel.setActiveItem(0);
      var GRID = Ext.ComponentQuery.query("dok_sama GRIDdok_sama grid[pid=GRIDdok_sama]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsave_header_click: function () {
    try {
      var me = this;
      var FRM = Ext.ComponentQuery.query("dok_sama FRMdok_sama")[0];
      var vdt = FRM.getValues(false, false, false, true);
      var params = Ext.encode({
        method: "proses_save_dokumen",
        NOMOR_AJU: vdt.NOMOR_AJU,
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "dok_sama/dok_sama", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        console.log(val);
      });
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsearch_vendor_click: function (btn) {
    try {
      var me = this;
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      var popup = Ext.define("TDK.MODREQUEST.dok_sama.popup_btsupplier", {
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
                var FRM = Ext.ComponentQuery.query("dok_sama FRMdok_sama")[0];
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
  btnewitem_click: function (btn) {
    try {
      var FRM = Ext.ComponentQuery.query("dok_sama FRMdok_sama")[0];
      var dtval = FRM.getValues(false, false, false, true);

      if (dtval.PO_CUSTTYPE === "" || dtval.PO_CUSTTYPE === null) {
        COMP.TipToast.toast("Error", "Pilih Stokis lebih dulu", { cls: "danger", delay: 2000 });
        return false;
      }

      var popup = Ext.define("TDK.view.dok_sama.popupitemproduk", {
        extend: "Ext.window.Window",
        alias: "widget.popupitemproduk",
        reference: "popupitemproduk",
        title: "Pilih Produk",
        modal: true,
        closeAction: "destroy",
        centered: true,
        autoScroll: true,
        layout: { type: "vbox", pack: "start", align: "stretch" },
        bodyPadding: "5 5 5 5",
        items: [
          {
            xtype: "form",
            border: false,
            frame: false,
            width: 900,
            height: 300,
            items: [],
          },
        ],
        dockedItems: [
          {
            xtype: "toolbar",
            dock: "top",
            items: [
              //
              "-",
              { xtype: "button", text: "Save", pid: "btsave_header", icon: vconfig.getstyle + "icon/save.ico", tooltip: "Save Data" },
            ],
            // other options....
          },
        ],
      });
      COMP.run.getmodulepopup("popupitemproduk", popup, this.getView());
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btadditem_click: function () {
    try {
      //
      var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
      COMP.run.getmodulepopup("FRMdok_sama_item", "TDK.MODREQUEST.dok_sama.FRMdok_sama_item", mainpanel);
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
