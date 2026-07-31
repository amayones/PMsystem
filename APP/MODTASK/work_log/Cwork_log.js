Ext.define("TDK.MODTASK.work_log.Cwork_log", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cwork_log",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller work_log");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD");
    return text;
  },

  btrefresh_click: function (btn) {
    try {
      var work_log     = btn.up("work_log");
      var GRIDwork_log = work_log.query("grid[pid=GRIDwork_log]")[0];
      GRIDwork_log.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var work_log = btn.up("work_log");
      var popup = Ext.create("TDK.MODTASK.work_log.FRMwork_log", {});
      popup.work_log = work_log;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
