Ext.define("TDK.MODREPORT.budget_report.Cbudget_report", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbudget_report",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller budget_report");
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

  btrefresh_click: function (btn) {
    try {
      var budget_report = btn.up("budget_report");
      var GRIDbudget_report = budget_report.query("grid[pid=GRIDbudget_report]")[0];
      GRIDbudget_report.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var budget_report = combo.up("budget_report");
    var btdownload = budget_report.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var budget_report = combo.up("budget_report");
      var tahun = combo.getValue();

      var GRIDbudget_report = budget_report.query("grid[pid=GRIDbudget_report]")[0];
      var store = GRIDbudget_report.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTbudget_report = budget_report.query("cartesian[pid=CHARTbudget_report]")[0];
      if (CHARTbudget_report) {
        var chartStore = CHARTbudget_report.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var budget_report = this.getView();
      var GRIDbudget_report = budget_report.query("grid[pid=GRIDbudget_report]")[0];
      var store = GRIDbudget_report.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTbudget_report = budget_report.query("cartesian[pid=CHARTbudget_report]")[0];
      if (CHARTbudget_report) {
        var chartStore = CHARTbudget_report.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = budget_report.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
