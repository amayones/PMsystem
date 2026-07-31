Ext.define("TDK.MODREPORT.project_summary.Cproject_summary", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_summary",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_summary");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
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

    var project_summary = combo.up("project_summary");
    var btdownload = project_summary.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var project_summary = combo.up("project_summary");
      var tahun = combo.getValue();

      var GRIDproject_summary = project_summary.query("grid[pid=GRIDproject_summary]")[0];
      var store = GRIDproject_summary.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTproject_summary = project_summary.query("cartesian[pid=CHARTproject_summary]")[0];
      if (CHARTproject_summary) {
        var chartStore = CHARTproject_summary.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var project_summary     = btn.up("project_summary");
      var GRIDproject_summary = project_summary.query("grid[pid=GRIDproject_summary]")[0];
      GRIDproject_summary.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
