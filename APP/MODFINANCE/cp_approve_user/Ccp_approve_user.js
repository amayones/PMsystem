Ext.define("TDK.MODFINANCE.cp_approve_user.Ccp_approve_user", {
  extend: "Ext.app.ViewController",
  alias: "controller.Ccp_approve_user",
  init: function (view) {
    this.control({
      "GRIDcp_approve_user button[pid=btrefresh]": { click: this.btrefresh_click },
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
      var GRIDmain = MODmain.query("grid[pid=GRIDcp_approve_user]")[0];
      GRIDmain.getStore().load();
      GRIDmain.updateLayout();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btdetail_rows_click: function (xgrid, rowIndex) {
    try {
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      xgrid.getSelectionModel().select(rowIndex);

      var popup = Ext.create("TDK.MODFINANCE.cp_approve_user.FRMcp_approve_user", {});
      popup.query("button[pid=btrefresh]")[0].on("click", this.btrefresh_tabapproval_click, this);
      const buttons = popup.query("button[pid=btaddData]");
      buttons.forEach((button) => {
        button.on("click", this.btadd_approvalitem_click, this);
      });
      const grids = popup.query("grid");
      grids.forEach((grid) => {
        grid.on(
          "itemclick",
          function (view, record, item, index, e, eOpts) {
            if (e.target.classList.contains("x-action-col-icon")) {
              this.rowdelete_approvalitem_click(view.ownerGrid, index);
            }
          },
          this
        );
      });

      var FRM = popup.query("form")[0];
      FRM.getForm().reset();
      FRM.getForm().setValues(vdt);

      var GRIDapproval_pr = popup.query("grid[pid=GRIDapproval_pr]")[0];
      GRIDapproval_pr.getStore().load();
      var GRIDapproval_st = popup.query("grid[pid=GRIDapproval_st]")[0];
      GRIDapproval_st.getStore().load();
      var GRIDapproval_receipt = popup.query("grid[pid=GRIDapproval_receipt]")[0];
      GRIDapproval_receipt.getStore().load();
      var GRIDapproval_shortage = popup.query("grid[pid=GRIDapproval_shortage]")[0];
      GRIDapproval_shortage.getStore().load();

      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btadd_approvalitem_click: function (cmp) {
    try {
      var me = this;
      var GRIDname = "GRID" + cmp.modulname;
      var FRMmain = cmp.up("window");
      var GRID = FRMmain.query("grid[pid=" + GRIDname + "]")[0];
      var FRM = FRMmain.query("form")[0];
      var vdt = FRM.getValues(false, false, false, true);
      var params = Ext.encode({
        method: "process_data",
        module: cmp.modulname + "_add",
        vdata: Ext.encode(vdt),
      });
      var hasil = COMP.run.getservice(vconfig.service_api + "cp_approve_user/cp_approve_user", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        if (val.success === "true") {
          COMP.TipToast.msgbox("success", val.message, { cls: "success", delay: 3000 });
          GRID.getStore().load();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  rowdelete_approvalitem_click: function (xgrid, rowIndex) {
    try {
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      xgrid.getSelectionModel().select(rowIndex);
      var me = this;
      Ext.MessageBox.confirm(
        "Hapus Approval",
        "Konfirmasi Hapus Approval",
        function (button) {
          if (button === "yes") {
            var params = Ext.encode({
              method: "process_data",
              module: "delete_approval",
              vdata: Ext.encode(vdt),
            });
            var hasil = COMP.run.getservice(vconfig.service_api + "cp_approve_user/cp_approve_user", params, "POST", me.var_global.jwt);
            hasil.then(function (content) {
              var val = Ext.decode(content, true)[0];
              if (val.success === "true") {
                COMP.TipToast.msgbox("success", val.message, { cls: "success", delay: 3000 });

                xgrid.getStore().removeAt(rowIndex);
                xgrid.doLayout();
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
  item_approval_edit: function (cmp, e) {
    try {
      var me = this;
      var GRID = cmp.cmp;
      var params = Ext.encode({
        method: "process_data",
        module: "update_approval",
        vdata: Ext.encode(e.record.data),
      });
      e.record.commit();
      var hasil = COMP.run.getservice(vconfig.service_api + "cp_approve_user/cp_approve_user", params, "POST", me.var_global.jwt);
      hasil.then(function (content) {
        var val = Ext.decode(content, true)[0];
        if (val.success === "true") {
          COMP.TipToast.msgbox("success", val.message, { cls: "success", delay: 3000 });
          GRID.getStore().load();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      }, this);
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btrefresh_tabapproval_click: function (cmp) {
    try {
      var FRMmain = cmp.up("window");
      var GRIDapproval_pr = FRMmain.query("grid[pid=GRIDapproval_pr]")[0];
      GRIDapproval_pr.getStore().load();
      var GRIDapproval_st = FRMmain.query("grid[pid=GRIDapproval_st]")[0];
      GRIDapproval_st.getStore().load();
      var GRIDapproval_receipt = FRMmain.query("grid[pid=GRIDapproval_receipt]")[0];
      GRIDapproval_receipt.getStore().load();
      var GRIDapproval_shortage = FRMmain.query("grid[pid=GRIDapproval_shortage]")[0];
      GRIDapproval_shortage.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
