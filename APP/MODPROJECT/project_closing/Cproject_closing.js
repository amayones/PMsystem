Ext.define("TDK.MODPROJECT.project_closing.Cproject_closing", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_closing",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller project_closing");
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
      var project_closing     = btn.up("project_closing");
      var GRIDproject_closing = project_closing.query("grid[pid=GRIDproject_closing]")[0];
      GRIDproject_closing.getStore().reload();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var project_closing = btn.up("project_closing");
      var popup = Ext.create("TDK.MODPROJECT.project_closing.FRMproject_closing", {});
      popup.project_closing = project_closing;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
