Ext.define("TDK.MODPROJECT.project_progress.Cproject_progress", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_progress",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_progress");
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
      var project_progress     = btn.up("project_progress");
      var GRIDproject_progress = project_progress.query("grid[pid=GRIDproject_progress]")[0];
      GRIDproject_progress.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
