Ext.define("TDK.MODSUPPORT.user_group.Cuser_group", {
    extend: "Ext.app.ViewController",
    alias: "controller.Cuser_group",
    init: function (view) {
      this.control({
        "GRIDuser_group button[pid=btrefresh]": { click: this.btrefresh_click },
      });
      this.listen({
        store: {},
      });
      this.var_global = {
        jwt: localStorage.getItem("TDK_JWT"),
        vprofile: Ext.decode(localStorage.getItem("TDK_PROFILE"))[0],
      };
      this.var_definition = {};
      this.renderpage();
    },
    formatamount: function (value) {
      var text = Ext.util.Format.number(value, "0,000.00/i");
      return text;
    },
    formatqty: function (value) {
      var text = Ext.util.Format.number(value, "0,000/i");
      return text;
    },
    renderpage: function () {
      try {
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btrefresh_click: function () {
        try {
          var me = this;
          var MODmain = me.getView();
          var GRIDmain = MODmain.query("grid[pid=GRIDuser_group]")[0];
          GRIDmain.getStore().load();
          GRIDmain.updateLayout();
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
  });
  