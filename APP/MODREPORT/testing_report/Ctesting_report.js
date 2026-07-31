Ext.define("TDK.MODREPORT.testing_report.Ctesting_report", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctesting_report",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller testing_report");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var testing_report = combo.up("testing_report");
    var btdownload = testing_report.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var testing_report = combo.up("testing_report");
      var tahun = combo.getValue();

      var GRIDtesting_report = testing_report.query("grid[pid=GRIDtesting_report]")[0];
      var store = GRIDtesting_report.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTtesting_report = testing_report.query("cartesian[pid=CHARTtesting_report]")[0];
      if (CHARTtesting_report) {
        var chartStore = CHARTtesting_report.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var testing_report     = btn.up("testing_report");
      var GRIDtesting_report = testing_report.query("grid[pid=GRIDtesting_report]")[0];
      GRIDtesting_report.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var testing_report     = this.getView();
      var GRIDtesting_report = testing_report.query("grid[pid=GRIDtesting_report]")[0];
      var store             = GRIDtesting_report.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTtesting_report = testing_report.query("cartesian[pid=CHARTtesting_report]")[0];
      if (CHARTtesting_report) {
        var chartStore = CHARTtesting_report.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = testing_report.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
