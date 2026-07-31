Ext.define("TDK.MODTASK.task_assignment.Ctask_assignment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctask_assignment",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller task_assignment");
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
      var task_assignment     = btn.up("task_assignment");
      var GRIDtask_assignment = task_assignment.query("grid[pid=GRIDtask_assignment]")[0];
      GRIDtask_assignment.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var task_assignment = btn.up("task_assignment");
      var popup = Ext.create("TDK.MODTASK.task_assignment.FRMtask_assignment", {});
      popup.task_assignment = task_assignment;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
