Ext.define("TDK.MODPROJECT.create_project.Ccreate_project", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ccreate_project",
  init: function (view) {
    this.control({});
    this.listen({
      store: {},
    });
    this.var_definition = {};
    this.renderpage();
  },

  renderpage: function () {
    try {
      console.log("renderer controller");
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  formatDate: function (value) {
    var text = value === null ? "" : moment(value).format("YYYY-MM-DD HH:mm:ss");
    return text;
  },

  btrefresh_click: function (btn) {
    try {
      var create_project = btn.up("create_project");
      var GRIDcreate_project = create_project.query("grid[pid=GRIDcreate_project]")[0];
      var store = GRIDcreate_project.getStore();
      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var create_project = btn.up("create_project");
      var popup = Ext.create("TDK.MODPROJECT.create_project.FRMcreate_project", {});
      popup.create_project = create_project;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
