Ext.define("TDK.MODREPORT.performance_dashboard.Cperformance_dashboard", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cperformance_dashboard",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller performance_dashboard");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatNumber: function (value) {
    return value ? Ext.util.Format.number(value, "0,000") : "0";
  },

  formatPct: function (value) {
    return value ? Ext.util.Format.number(value, "0.00") + " %" : "0 %";
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var performance_dashboard = combo.up("performance_dashboard");
    var btdownload = performance_dashboard.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var performance_dashboard = combo.up("performance_dashboard");
      var tahun = combo.getValue();

      var GRIDperformance_dashboard = performance_dashboard.query("grid[pid=GRIDperformance_dashboard]")[0];
      var store = GRIDperformance_dashboard.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTperformance_dashboard = performance_dashboard.query("cartesian[pid=CHARTperformance_dashboard]")[0];
      if (CHARTperformance_dashboard) {
        var chartStore = CHARTperformance_dashboard.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var performance_dashboard = btn.up("performance_dashboard");
      var GRIDperformance_dashboard = performance_dashboard.query("grid[pid=GRIDperformance_dashboard]")[0];
      GRIDperformance_dashboard.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var performance_dashboard = this.getView();
      var GRIDperformance_dashboard = performance_dashboard.query("grid[pid=GRIDperformance_dashboard]")[0];
      var store = GRIDperformance_dashboard.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTperformance_dashboard = performance_dashboard.query("cartesian[pid=CHARTperformance_dashboard]")[0];
      if (CHARTperformance_dashboard) {
        var chartStore = CHARTperformance_dashboard.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = performance_dashboard.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
