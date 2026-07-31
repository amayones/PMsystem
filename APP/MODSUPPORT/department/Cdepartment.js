Ext.define("TDK.MODSUPPORT.department.Cdepartment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cdepartment",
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
      var department = btn.up("department");
      var GRIDdepartment = department.query("grid[pid=GRIDdepartment]")[0];
      var store = GRIDdepartment.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var department = btn.up("department");
      var popup = Ext.create("TDK.MODSUPPORT.department.FRMdepartment", {});
      popup.department = department;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
