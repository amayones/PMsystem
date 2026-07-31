Ext.define("TDK.MODMASTER.skill.Cskill", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cskill",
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
      var skill = btn.up("skill");
      var GRIDskill = skill.query("grid[pid=GRIDskill]")[0];
      var store = GRIDskill.getStore();

      store.loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var skill = btn.up("skill");
      var popup = Ext.create("TDK.MODMASTER.skill.FRMskill", {});
      popup.skill = skill;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
