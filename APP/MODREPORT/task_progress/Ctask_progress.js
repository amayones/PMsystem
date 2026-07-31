Ext.define("TDK.MODREPORT.task_progress.Ctask_progress", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctask_progress",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller task_progress");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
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

    var task_progress = combo.up("task_progress");
    var btdownload = task_progress.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var task_progress = combo.up("task_progress");
      var tahun = combo.getValue();

      var GRIDtask_progress = task_progress.query("grid[pid=GRIDtask_progress]")[0];
      var store = GRIDtask_progress.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTtask_progress = task_progress.query("cartesian[pid=CHARTtask_progress]")[0];
      if (CHARTtask_progress) {
        var chartStore = CHARTtask_progress.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var task_progress     = btn.up("task_progress");
      var GRIDtask_progress = task_progress.query("grid[pid=GRIDtask_progress]")[0];
      GRIDtask_progress.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var task_progress     = this.getView();
      var GRIDtask_progress = task_progress.query("grid[pid=GRIDtask_progress]")[0];
      var store             = GRIDtask_progress.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTtask_progress = task_progress.query("cartesian[pid=CHARTtask_progress]")[0];
      if (CHARTtask_progress) {
        var chartStore = CHARTtask_progress.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = task_progress.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
