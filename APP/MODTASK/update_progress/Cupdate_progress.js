Ext.define("TDK.MODTASK.update_progress.Cupdate_progress", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cupdate_progress",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller update_progress");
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
      var update_progress     = btn.up("update_progress");
      var GRIDupdate_progress = update_progress.query("grid[pid=GRIDupdate_progress]")[0];
      GRIDupdate_progress.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
