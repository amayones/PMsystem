Ext.define("TDK.MODPROJECT.project_schedule.Cproject_schedule", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_schedule",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_schedule");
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
      var project_schedule     = btn.up("project_schedule");
      var GRIDproject_schedule = project_schedule.query("grid[pid=GRIDproject_schedule]")[0];
      GRIDproject_schedule.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var project_schedule = btn.up("project_schedule");
      var popup = Ext.create("TDK.MODPROJECT.project_schedule.FRMproject_schedule", {});
      popup.project_schedule = project_schedule;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
