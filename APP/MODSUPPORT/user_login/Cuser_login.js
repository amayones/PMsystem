Ext.define("TDK.MODSUPPORT.user_login.Cuser_login", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cuser_login",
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
      var user_login = btn.up("user_login");
      var GRIDuser_login = user_login.query("grid[pid=GRIDuser_login]")[0];
      var store = GRIDuser_login.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var user_login = btn.up("user_login");
      var popup = Ext.create("TDK.MODSUPPORT.user_login.FRMuser_login", {});
      popup.user_login = user_login;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
