Ext.define("TDK.MODADMIN.branch.Cbranch", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cbranch",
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
      var branch = btn.up("branch");
      var GRIDbranch = branch.query("grid[pid=GRIDbranch]")[0];
      var store = GRIDbranch.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var branch = btn.up("branch");
      var popup = Ext.create("TDK.MODADMIN.branch.FRMbranch", {});
      popup.branch = branch;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
