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
        var FRM = Ext.ComponentQuery.query("FRMmcostcenter form")[0];
        FRM.getForm().reset();
  
        var me = this;
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
  
        COMP.run.getmodulepopup("FRMmcostcenter", "TDK.mcostcenter.FRMmcostcenter", mainpanel);
      
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btcreate_click: function () {
      try {
        var me = this;
        var mainpanel = Ext.ComponentQuery.query("FRMmcostcenter")[0];
        var GRID = Ext.ComponentQuery.query("GRIDmcostcenter grid[pid=GRIDmcostcenter]")[0];
        var FRM = Ext.ComponentQuery.query("FRMmcostcenter form")[0];
        var MAIN_dtval = FRM.getValues(false, false, false, true);
        if (MAIN_dtval.CTCODE === "") 
        {
          COMP.TipToast.msgbox("Error", "Input CODE first", { cls: "danger", delay: 2000 });
          return false;
        }
        if (MAIN_dtval.CTNAME === "") 
        {
          COMP.TipToast.msgbox("Error", "Input COST CONTER first", { cls: "danger", delay: 2000 });
          return false;
        }
        else if (MAIN_dtval.CTID !== "")
        {
          Ext.MessageBox.confirm(
            "Confirmation",
            "Confirm Save Data",
            function (button) {
              if (button === "yes") {
                var params = Ext.encode({
                  method: "update",
                  module: "mcostcenter",
                  data: Ext.encode(MAIN_dtval),
                });
                var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
                hasil.then(function (content) {
                  var val = Ext.decode(content, true);
                  if (val.success === "true") {
                    COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                    FRM.reset();
                    mainpanel.close();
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
        else
        {
          Ext.MessageBox.confirm(
            "Confirmation",
            "Confirm Save Data",
            function (button) {
              if (button === "yes") {
                var params = Ext.encode({
                  method: "create",
                  module: "mcostcenter",
                  data: Ext.encode(MAIN_dtval),
                });
                var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
                hasil.then(function (content) {
                  var val = Ext.decode(content, true);
                  if (val.success === "true") {
                    COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                    FRM.reset();
                    mainpanel.close();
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
        console.log(1);
        var panel = Ext.ComponentQuery.query("mcostcenter")[0];
        panel.setActiveItem(0);
        var GRID = Ext.ComponentQuery.query("mcostcenter GRIDmcostcenter grid[pid=GRIDmcostcenter]")[0];
        GRID.getStore().load();
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    btdetail_rows_click: function (xgrid, rowIndex) {
      try {
        var me = this;
        var vdt = xgrid.getStore().getAt(rowIndex).data;
        var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
        var load_edit = COMP.run.getmodulepopup("FRMmcostcenter", "TDK.MODFINANCE.mcostcenter.mcostcenter", mainpanel);
        if (load_edit) {
          var FRM = Ext.ComponentQuery.query("FRMmcostcenter form")[0];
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
        var mainpanel = Ext.ComponentQuery.query("FRMmcostcenter")[0];
        var GRID = Ext.ComponentQuery.query("GRIDmcostcenter grid[pid=GRIDmcostcenter]")[0];
        var FRM = Ext.ComponentQuery.query("FRMmcostcenter form")[0];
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
                method: "delete",
                module: "mcostcenter",
                data: Ext.encode(MAIN_dtval.CTID),
              });
              var hasil = COMP.run.getservice(vconfig.service_api + "mcostcenter/mcostcenter", params, "POST", me.var_global.jwt);
              hasil.then(function (content) {
                var val = Ext.decode(content, true);
                if (val.success === "true") {
                  COMP.TipToast.msgbox("Success", val.message, { cls: "success", delay: 3000 });
                  FRM.reset();
                  mainpanel.close();
                  GRID.getStore().load();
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
  