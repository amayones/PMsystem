Ext.define("TDK.MODSUPPORT.cp_userlogin.Ccp_userlogin", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ccp_userlogin",
  init: function (view) {
    this.control({
      "GRIDcp_userlogin button[pid=btrefresh]": { click: this.btrefresh_click },
      "GRIDcp_userlogin button[pid=btnew]": { click: this.btnew_click },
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
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function () {
    try {
      var me = this;
      var MODmain = me.getView();
      var GRIDmain = MODmain.query("grid[pid=GRIDcp_userlogin]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_click: function () {
    try {
      var popup = Ext.create("TDK.MODSUPPORT.cp_userlogin.FRMcp_userlogin",{});
      popup.query("button[pid=btsave]")[0].on("click", this.btsave_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      var FRM = popup.query("form")[0];
      FRM.getForm().reset();
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrow_itemclick: function (xgrid, rowIndex) {
    try {
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      xgrid.getSelectionModel().select(rowIndex);

      var popup = Ext.create("TDK.MODSUPPORT.cp_userlogin.FRMcp_userlogin",{});
      popup.query("button[pid=btsave]")[0].on("click", this.btsave_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);

      var FRM = popup.query("form")[0];
      FRM.getForm().reset();
      FRM.getForm().setValues(vdt);
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btsave_click: function (cmp) {
    try {
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      if (vdt.USERLOGIN === "") {
        COMP.TipToast.msgbox("Error", "Userlogin cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.USERNAME === "") {
        COMP.TipToast.msgbox("Error", "Username cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      // if (vdt.USEREMAIL === "") {
      //   COMP.TipToast.msgbox("Error", "Email cannot be empty", { cls: "danger", delay: 2000 });
      //   return false;
      // }
      if (vdt.USERDEPT === "") {
        COMP.TipToast.msgbox("Error", "Department cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.USERACTIVE === "" || vdt.USERACTIVE === null) {
        COMP.TipToast.msgbox("Error", "Active Status cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.USERGROUP === "" || vdt.USERGROUP === null) {
        COMP.TipToast.msgbox("Error", "User Group cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      if (vdt.USERPASSWORD === "") {
        COMP.TipToast.msgbox("Error", "Password cannot be empty", { cls: "danger", delay: 2000 });
        return false;
      }
      FRM.getForm().setValues({
        DTPROCESS: vdt.USERID === 0 ? "create_user" : "update_user",
      });
      return this.send_toserver("Save Data", "Confirm Save Data", FRMmain);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  send_toserver: function (title, titledesc, FRMmain) {
    try {
      if(!FRMmain) return false;
      var me = this;
      var FRM = FRMmain.query("form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      Ext.MessageBox.confirm(
        title,
        titledesc,
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "process_data",
              module: vdt.DTPROCESS,
              vdata: Ext.encode(vdt),
            });
            var hasil = COMP.run.getservice(vconfig.service_api + "cp_userlogin/cp_userlogin", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                COMP.TipToast.msgbox("success", val.message, { cls: "success", delay: 3000 });
                FRMmain.close();
              } else {
                COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
              }
            }, this);
          }
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btdelete_click: function (cmp) {
    try {
      var FRMmain = cmp.up("window");
      var FRM = FRMmain.query("form")[0];
      FRM.getForm().setValues({
        DTPROCESS: "delete_user",
      });
      return this.send_toserver("Delete Data", "Confirm Delete data", FRMmain);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
