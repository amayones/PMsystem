Ext.define("TDK.MODREPORT.productivity.Cproductivity", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproductivity",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller productivity");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatPct: function (value) {
    return value ? Ext.util.Format.number(value, "0.00") + " %" : "0 %";
  },

  formatNumber: function (value) {
    return value ? Ext.util.Format.number(value, "0,000") : "0";
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var productivity = combo.up("productivity");
    var btdownload = productivity.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var productivity = combo.up("productivity");
      var tahun = combo.getValue();

      var GRIDproductivity = productivity.query("grid[pid=GRIDproductivity]")[0];
      var store = GRIDproductivity.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTproductivity = productivity.query("cartesian[pid=CHARTproductivity]")[0];
      if (CHARTproductivity) {
        var chartStore = CHARTproductivity.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var productivity = btn.up("productivity");
      var GRIDproductivity = productivity.query("grid[pid=GRIDproductivity]")[0];
      GRIDproductivity.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
