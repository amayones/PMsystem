Ext.define("TDK.MODFINANCE.budget_realization.Cbudget_realization", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbudget_realization",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller budget_realization");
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
    return value ? value + " %" : "0 %";
  },

  btrefresh_click: function (btn) {
    try {
      var budget_realization     = btn.up("budget_realization");
      var GRIDbudget_realization = budget_realization.query("grid[pid=GRIDbudget_realization]")[0];
      GRIDbudget_realization.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
