Ext.define("TDK.MODREPORT.project_detail.Cproject_detail", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_detail",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_detail");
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

    var project_detail = combo.up("project_detail");
    var btdownload = project_detail.query("button[pid=btdownload]")[0];
    if (btdownload) {
      btdownload.nvdata.TAHUN = tahun;
    }
  },

  applyFilter: function (combo) {
    try {
      var project_detail = combo.up("project_detail");
      var tahun = combo.getValue();

      var GRIDproject_detail = project_detail.query("grid[pid=GRIDproject_detail]")[0];
      var store = GRIDproject_detail.getStore();
      store.getProxy().setExtraParam("TAHUN", tahun || "");
      store.loadPage(1);

      var CHARTproject_detail = project_detail.query("cartesian[pid=CHARTproject_detail]")[0];
      if (CHARTproject_detail) {
        var chartStore = CHARTproject_detail.getStore();
        chartStore.getProxy().setExtraParam("TAHUN", tahun || "");
        chartStore.load();
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btrefresh_click: function (btn) {
    try {
      var project_detail = btn.up("project_detail");
      var GRIDproject_detail = project_detail.query("grid[pid=GRIDproject_detail]")[0];
      GRIDproject_detail.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  filter_project: function (PROJECTID) {
    try {
      var project_detail = this.getView();
      var GRIDproject_detail = project_detail.query("grid[pid=GRIDproject_detail]")[0];
      var store = GRIDproject_detail.getStore();
      store.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
      store.loadPage(1);

      var CHARTproject_detail = project_detail.query("cartesian[pid=CHARTproject_detail]")[0];
      if (CHARTproject_detail) {
        var chartStore = CHARTproject_detail.getStore();
        chartStore.getProxy().setExtraParam("PROJECTID", PROJECTID || "");
        chartStore.load();
      }

      var btdownload = project_detail.query("button[pid=btdownload]")[0];
      if (btdownload) {
        btdownload.nvdata.PROJECTID = PROJECTID || "";
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
