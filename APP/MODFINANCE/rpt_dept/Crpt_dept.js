Ext.define("TDK.MODFINANCE.rpt_dept.Crpt_dept", {
  extend: "Ext.app.ViewController",
  alias: "controller.Crpt_dept",
  init: function (view) {
    this.control({
      "rpt_dept button[pid=btrefresh]": { click: this.btrefresh_click },
    });
    this.listen({
      store: {},
    });
    this.var_global = {
      jwt: localStorage.getItem("TDK_JWT"),
    };
    this.var_definition = {};
    this.renderpage();
  },
  formatamount: function (value) {
    var text = Ext.util.Format.number(value, "0,000.00/i");
    return text;
  },
  formatqty: function (value) {
    var text = Ext.util.Format.number(value, "0,000/i");
    return text;
  },
  renderpage: function () {
    try {
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function (cmp) {
    try {
      var FRMmain = cmp.up("form");
      var panel = FRMmain.up();
      panel.setActiveItem(0);
      var GRID = FRMmain.query("grid[pid=GRIDrpt_dept]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
