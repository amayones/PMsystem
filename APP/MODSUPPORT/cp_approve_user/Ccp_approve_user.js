Ext.define("TDK.MODSUPPORT.cp_approve_user.Ccp_approve_user", {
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
          var GRIDmain = Ext.ComponentQuery.query("GRIDcp_approve_user grid[pid=GRIDcp_approve_user]")[0];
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
    
          var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
          FRM.getForm().reset();
          FRM.getForm().setValues(vdt);
  
          var GRIDapproval_pr = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_pr]")[0];
          GRIDapproval_pr.getStore().load();
          var GRIDapproval_st = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_st]")[0];
          GRIDapproval_st.getStore().load();
          var GRIDapproval_receipt = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_receipt]")[0];
          GRIDapproval_receipt.getStore().load();
          var GRIDapproval_shortage = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_shortage]")[0];
          GRIDapproval_shortage.getStore().load();
          
          var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
          COMP.run.getmodulepopup("FRMcp_approve_user", "TDK.MODSUPPORT.cp_approve_user.FRMcp_approve_user", mainpanel);
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
      btadd_approvalitem_click: function (cmp) {
        try {
          var me = this;
          var GRIDname = "GRID" + cmp.modulname;
          var GRID = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=" + GRIDname + "]")[0];
          var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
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
      btrefresh_tabapproval_click: function () {
        try {
          var GRIDapproval_pr = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_pr]")[0];
          GRIDapproval_pr.getStore().load();
          var GRIDapproval_st = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_st]")[0];
          GRIDapproval_st.getStore().load();
          var GRIDapproval_receipt = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_receipt]")[0];
          GRIDapproval_receipt.getStore().load();
          var GRIDapproval_shortage = Ext.ComponentQuery.query("FRMcp_approve_user grid[pid=GRIDapproval_shortage]")[0];
          GRIDapproval_shortage.getStore().load();
         
        } catch (ex) {
          COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
        }
      },
  });
  