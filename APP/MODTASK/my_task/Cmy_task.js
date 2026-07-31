Ext.define("TDK.MODTASK.my_task.Cmy_task", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmy_task",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller my_task");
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
      var my_task = btn.up("my_task");
      var GRIDmy_task = my_task.query("grid[pid=GRIDmy_task]")[0];
      GRIDmy_task.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
