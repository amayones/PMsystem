Ext.define("TDK.MODTASK.task_list.Ctask_list", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ctask_list",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller task_list");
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
      var task_list = btn.up("task_list");
      var GRIDtask_list = task_list.query("grid[pid=GRIDtask_list]")[0];
      GRIDtask_list.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var task_list = btn.up("task_list");
      var popup = Ext.create("TDK.MODTASK.task_list.FRMtask_list", {});
      popup.task_list = task_list;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
