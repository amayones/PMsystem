Ext.define("TDK.MODSUPPORT.cp_approve_receipt.Ccp_approve_receipt", {
    extend: "Ext.app.ViewController",
    alias: "controller.Ccp_approve_receipt",
    init: function (view) {
      this.control({
        "GRIDcp_approve_receipt button[pid=btrefresh]": { click: this.btrefresh_click },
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
    formatAmount: function (value) {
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
        COMP.TipToast.toast("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btrefresh_click: function () {
        try {
          var GRIDmain = Ext.ComponentQuery.query("GRIDcp_approve_receipt grid[pid=GRIDcp_approve_receipt]")[0];
          GRIDmain.getStore().load();
          GRIDmain.updateLayout();
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
  });
  