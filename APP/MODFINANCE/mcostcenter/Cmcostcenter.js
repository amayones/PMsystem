Ext.define("TDK.MODFINANCE.mcostcenter.Cmcostcenter", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmcostcenter",
  init: function (view) {
    this.control({
      "GRIDmcostcenter button[pid=btnew]": { click: this.btnew_click },
      "mcostcenter button[pid=btrefresh]": { click: this.btrefresh_click },
      "FRMmcostcenter button[pid=btdelete]": { click: this.btdelete_click },
    });
    this.listen({
      store: {},
    });
    this.var_global = {
      jwt: localStorage.getItem("TDK_JWT"),
      vprofile: localStorage.getItem("TDK_PROFILE"),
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
  btnew_click: function () {
    try {
      var popup = Ext.create("TDK.MODFINANCE.mcostcenter.FRMmcostcenter", {});
      var FRM = popup.query("form")[0];
      FRM.getForm().reset();

      popup.query("button[pid=btnew]")[0].on("click", this.btnew_reset_click, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_reset_click: function (cmp) {
    try {
      var popup = cmp.up("window");
      var FRM = popup.query("form")[0];
      FRM.getForm().reset();

      popup.query("button[pid=btnew]")[0].on("click", this.btnew_reset_click, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btcreate_click: function (cmp) {
    try {
      var me = this;
      var MODmain = me.getView();
      var FRMmain = cmp.up("window");
      var GRID = MODmain.query("grid[pid=GRIDcostcenter]")[0];
      var FRM = FRMmain.query("form")[0];
      var MAIN_dtval = FRM.getValues(false, false, false, true);
      var vprofile = Ext.decode(this.var_global.vprofile)[0];
      if (MAIN_dtval.CTCODE === "") {
        COMP.TipToast.msgbox("Error", "Input CODE first", { cls: "danger", delay: 2000 });
        return false;
      }
      if (MAIN_dtval.CTNAME === "") {
        COMP.TipToast.msgbox("Error", "Input COST CONTER first", { cls: "danger", delay: 2000 });
        return false;
      } else if (MAIN_dtval.CTID !== "") {
        Ext.MessageBox.confirm(
          "Confirmation",
          "Confirm Save Data",
          function (button) {
            if (button === "yes") {
              var params = Ext.encode({
                method: "updatecc",
                module: "mcostcenter",
                data: Ext.encode(MAIN_dtval),
                VUSERNAME: vprofile.USERNAME,
              });
              var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
              hasil.then(function (content) {
                var val = Ext.decode(content, true);
                if (val.success === "true") {
                  COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                  FRM.reset();
                  FRMmain.close();
                  GRID.getStore().load();
                } else {
                  COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
                }
              }, this);
            }
          },
          this
        );
      } else {
        Ext.MessageBox.confirm(
          "Confirmation",
          "Confirm Save Data",
          function (button) {
            if (button === "yes") {
              var params = Ext.encode({
                method: "create",
                module: "mcostcenter",
                data: Ext.encode(MAIN_dtval),
                VUSERNAME: vprofile.USERNAME,
              });
              var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
              hasil.then(function (content) {
                var val = Ext.decode(content, true);
                if (val.success === "true") {
                  COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                  FRM.reset();
                  FRMmain.close();
                  GRID.getStore().load();
                } else {
                  COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
                }
              }, this);
            }
          },
          this
        );
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_click: function () {
    try {
      var me = this;
      var MODmain = me.getView();
      var panel = MODmain;
      panel.setActiveItem(0);
      var GRID = MODmain.query("grid[pid=GRIDmcostcenter]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btdetail_rows_click: function (xgrid, rowIndex) {
    try {
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODFINANCE.mcostcenter.FRMmcostcenter", {});
      popup.query("button[pid=btnew]")[0].on("click", this.btnew_reset_click, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.show();
      var load_edit = popup;
      if (load_edit) {
        var FRM = popup.query("form")[0];
        me.edit_header(FRM, vdt);
      }
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  edit_header: function (FRM, vdt) {
    try {
      var me = this;
      var params = Ext.encode({
        method: "edit",
        data: vdt,
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true);
        if (val.success === "true") {
          COMP.TipToast.msgbox("Info", val.message, { cls: "info", delay: 2000 });
          var vdtload = val.data;
          FRM.getForm().reset();
          FRM.getForm().setValues(vdtload);
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btdelete_click: function (grid, rowIndex, colIndex) {
    try {
      var me = this;
      var FRMmain = grid.up("window");
      var FRM = FRMmain.query("form")[0];
      var MAIN_dtval = FRM.getValues(false, false, false, true);
      if (MAIN_dtval.CTID === "") {
        COMP.TipToast.msgbox("Error", "Data to be deleted Null", { cls: "danger", delay: 2000 });
        return false;
      }
      Ext.MessageBox.confirm(
        "Confirmation",
        "Confirm Delete Data",
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "deletecc",
              module: "mcostcenter",
              data: Ext.encode(MAIN_dtval.CTID),
            });
            var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true);
              if (val.success === "true") {
                COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                FRM.reset();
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
});
