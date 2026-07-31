Ext.define("TDK.MODREPORT.bug_report.Cbug_report", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbug_report",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller bug_report");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
  },

  cbtahun_select: function (combo, record) {
    var tahun = combo.getValue();
    this.applyFilter(combo);

    var bug_report = combo.up("bug_report");
    var btdownload = bug_report.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var bug_report = combo.up("bug_report");
      var tahun = combo.getValue();

      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];
      var store = GRIDbug_report.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTbug_report = bug_report.query("cartesian[pid=CHARTbug_report]")[0];
      if (CHARTbug_report) {
        var chartStore = CHARTbug_report.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var bug_report = this.getView();
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];
      var store = GRIDbug_report.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTbug_report = bug_report.query("cartesian[pid=CHARTbug_report]")[0];
      if (CHARTbug_report) {
        var chartStore = CHARTbug_report.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = bug_report.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var bug_report = btn.up("bug_report");
      var GRIDbug_report = bug_report.query("grid[pid=GRIDbug_report]")[0];
      GRIDbug_report.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
