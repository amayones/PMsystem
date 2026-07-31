Ext.define("TDK.MODPROJECT.project_assignment.Cproject_assignment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_assignment",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_assignment");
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
      var project_assignment = btn.up("project_assignment");
      var GRIDproject_assignment = project_assignment.query("grid[pid=GRIDproject_assignment]")[0];
      GRIDproject_assignment.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var project_assignment = btn.up("project_assignment");
      var popup = Ext.create("TDK.MODPROJECT.project_assignment.FRMproject_assignment", {});
      popup.project_assignment = project_assignment;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
