Ext.define("TDK.MODREPORT.kpi_dashboard.Ckpi_dashboard", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ckpi_dashboard",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller kpi_dashboard");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var kpi_dashboard = btn.up("kpi_dashboard");
      var GRIDkpi_dashboard = kpi_dashboard.query("grid[pid=GRIDkpi_dashboard]")[0];
      GRIDkpi_dashboard.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var kpi_dashboard = combo.up("kpi_dashboard");
    var btdownload = kpi_dashboard.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var kpi_dashboard = combo.up("kpi_dashboard");
      var tahun = combo.getValue();

      var GRIDkpi_dashboard = kpi_dashboard.query("grid[pid=GRIDkpi_dashboard]")[0];
      var store = GRIDkpi_dashboard.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTkpi_dashboard = kpi_dashboard.query("cartesian[pid=CHARTkpi_dashboard]")[0];
      if (CHARTkpi_dashboard) {
        var chartStore = CHARTkpi_dashboard.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var kpi_dashboard = this.getView();
      var GRIDkpi_dashboard = kpi_dashboard.query("grid[pid=GRIDkpi_dashboard]")[0];
      var store = GRIDkpi_dashboard.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTkpi_dashboard = kpi_dashboard.query("cartesian[pid=CHARTkpi_dashboard]")[0];
      if (CHARTkpi_dashboard) {
        var chartStore = CHARTkpi_dashboard.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = kpi_dashboard.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
