Ext.define("TDK.MODTASK.attachment.Cattachment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cattachment",
  init: function (view) {
    this.control({});
    this.listen({ store: {} });
    this.var_definition = {};
    this.renderpage();
  },
  renderpage: function () {
    try {
      console.log("renderer controller attachment");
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
      var attachment     = btn.up("attachment");
      var GRIDattachment = attachment.query("grid[pid=GRIDattachment]")[0];
      GRIDattachment.getStore().loadPage(1);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  btnew_click: function (btn) {
    try {
      var attachment = btn.up("attachment");
      var popup = Ext.create("TDK.MODTASK.attachment.FRMattachment", {});
      popup.attachment = attachment;
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
