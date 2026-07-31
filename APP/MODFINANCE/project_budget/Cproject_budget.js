Ext.define("TDK.MODFINANCE.project_budget.Cproject_budget", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_budget",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_budget");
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

  btrefresh_click: function (btn) {
    try {
      var project_budget     = btn.up("project_budget");
      var GRIDproject_budget = project_budget.query("grid[pid=GRIDproject_budget]")[0];
      GRIDproject_budget.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var project_budget = btn.up("project_budget");
      var popup = Ext.create("TDK.MODFINANCE.project_budget.FRMproject_budget", {});
      popup.project_budget = project_budget;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
