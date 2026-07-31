Ext.define("TDK.MODADMIN.project_type.Cproject_type", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cproject_type",
  init: function (view) {
    this.control({});
    this.listen({
      store: {},
    });
    this.var_global = {
      jwt: localStorage.getItem("TDK_JWT"),
      vprofile: Ext.decode(localStorage.getItem("TDK_PROFILE"), true),
    };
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
      var project_type = btn.up("project_type");
      var GRIDproject_type = project_type.query("grid[pid=GRIDproject_type]")[0];
      var store = GRIDproject_type.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var project_type = btn.up("project_type");
      var popup = Ext.create("TDK.MODADMIN.project_type.FRMproject_type", {});
      popup.project_type = project_type;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
