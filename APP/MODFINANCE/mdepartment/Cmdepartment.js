Ext.define("TDK.MODFINANCE.mdepartment.Cmdepartment", {
  extend: "Ext.app.ViewController",
  alias: "controller.Cmdepartment",
  init: function (view) {
    this.control({
      "GRIDmdepartment button[pid=btnew]": { click: this.btnew_click },
      "mdepartment button[pid=btrefresh]": { click: this.btrefresh_click },
      "FRMmdepartment button[pid=btdelete]": { click: this.btdelete_click },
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
      var popup = Ext.create("TDK.MODFINANCE.mdepartment.FRMmdepartment", {
        title: "Input Department Baru",
      });
      var FRM = popup.query("form")[0];
      FRM.getForm().reset();

      popup.query("button[pid=btnew]")[0].on("click", this.btnew_click_reset, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.on(
        "close",
        function () {
          try {
            var me = this;
            var MODmain = me.getView();
            var GRIDmain = MODmain.query("grid[pid=GRIDmdepartment]")[0];
            GRIDmain.getStore().load();
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      var GRIDarea_approval = popup.query("grid[pid=GRIDarea_approval]")[0];
      GRIDarea_approval.on(
        "itemdblclick",
        function (xgrid, rec) {
          return COMP.TipToast.msgbox("Error", "Please save data before setting approval", { cls: "danger", delay: 2000 });
          var FRMmain = xgrid.up("window");
          var FRM = FRMmain.query("form")[0];
          var dtval = FRM.getValues(false, false, false, true);
          var ndata = {
            DEPTCODE: dtval.KODE1,
            MODULENAME: rec.data.MODULE_CODE,
          };
          var npopup = Ext.create("TDK.MODFINANCE.mdepartment.FRMdept_approval", {
            title: "Setting Approval (" + rec.data.MODULE_CODE + ")",
          });
          var GRIDsetting_approval = npopup.query("grid[pid=GRIDsetting_approval]")[0];
          var btsave_approve = npopup.query("button[pid=btsave_approve]")[0];
          btsave_approve.on("click", this.btsave_approve, this);
          GRIDsetting_approval.nvdata = ndata;
          GRIDsetting_approval.getStore().nvdata = ndata;
          return npopup.show();
        },
        this
      );
      popup.show();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btnew_click_reset: function (cmp) {
    try {
      var popup = cmp.up("window");
      var FRM = popup.query("form")[0];
      FRM.getForm().reset();

      popup.query("button[pid=btnew]")[0].on("click", this.btnew_click_reset, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.on(
        "close",
        function () {
          try {
            var me = this;
            var MODmain = me.getView();
            var GRIDmain = MODmain.query("grid[pid=GRIDmdepartment]")[0];
            GRIDmain.getStore().load();
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      var GRIDarea_approval = popup.query("grid[pid=GRIDarea_approval]")[0];
      GRIDarea_approval.on(
        "itemdblclick",
        function (xgrid, rec) {
          var FRMmain = xgrid.up("window");
          var FRM = FRMmain.query("form")[0];
          var dtval = FRM.getValues(false, false, false, true);
          var ndata = {
            DEPTCODE: dtval.KODE1,
            MODULENAME: rec.data.MODULE_CODE,
          };
          var npopup = Ext.create("TDK.MODFINANCE.mdepartment.FRMdept_approval", {
            title: "Setting Approval (" + rec.data.MODULE_CODE + ")",
          });
          var GRIDsetting_approval = npopup.query("grid[pid=GRIDsetting_approval]")[0];
          var btsave_approve = npopup.query("button[pid=btsave_approve]")[0];
          btsave_approve.on("click", this.btsave_approve, this);
          GRIDsetting_approval.nvdata = ndata;
          GRIDsetting_approval.getStore().nvdata = ndata;
          return npopup.show();
        },
        this
      );
      popup.show();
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
      var GRID = MODmain.query("grid[pid=GRIDmdepartment]")[0];
      GRID.getStore().load();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
  btcreate_click: function (cmp) {
    try {
      var me = this;
      var MODmain = me.getView();
      var FRMmain = cmp.up("window");
      var GRID = MODmain.query("grid[pid=GRIDmdepartment]")[0];
      var FRM = FRMmain.query("form")[0];
      var MAIN_dtval = FRM.getValues(false, false, false, true);
      var vprofile = Ext.decode(this.var_global.vprofile)[0];
      if (MAIN_dtval.DEFCODE === "") {
        COMP.TipToast.msgbox("Error", "Input Code first", { cls: "danger", delay: 2000 });
        return false;
      }
      if (MAIN_dtval.DEFNAME === "") {
        COMP.TipToast.msgbox("Error", "Input DEPARTMENT first", { cls: "danger", delay: 2000 });
        return false;
      } else if (MAIN_dtval.DEFID !== "") {
        Ext.MessageBox.confirm(
          "Confirmation",
          "Confirm Save Data",
          function (button) {
            if (button === "yes") {
              var params = Ext.encode({
                method: "update",
                module: "mdepartment",
                data: Ext.encode(MAIN_dtval),
                VUSERNAME: vprofile.USERNAME,
              });
              var hasil = COMP.run.getservice(vconfig.service_api + "mdepartment/mdepartment", params, "POST", me.var_global.jwt);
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
                module: "mdepartment",
                data: Ext.encode(MAIN_dtval),
                VUSERNAME: vprofile.USERNAME,
              });
              var hasil = COMP.run.getservice(vconfig.service_api + "mdepartment/mdepartment", params, "POST", me.var_global.jwt);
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
  btdetail_rows_click: function (xgrid, rowIndex) {
    try {
      var me = this;
      var vdt = xgrid.getStore().getAt(rowIndex).data;
      var popup = Ext.create("TDK.MODFINANCE.mdepartment.FRMmdepartment", {
        title: "Edit Department",
      });
      popup.query("button[pid=btnew]")[0].on("click", this.btnew_click_reset, this);
      popup.query("button[pid=btcreate]")[0].on("click", this.btcreate_click, this);
      popup.query("button[pid=btdelete]")[0].on("click", this.btdelete_click, this);
      popup.on(
        "close",
        function () {
          try {
            var me = this;
            var MODmain = me.getView();
            var GRIDmain = MODmain.query("grid[pid=GRIDmdepartment]")[0];
            GRIDmain.getStore().load();
          } catch (ex) {
            COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
          }
        },
        this
      );
      var GRIDarea_approval = popup.query("grid[pid=GRIDarea_approval]")[0];
      GRIDarea_approval.on(
        "itemdblclick",
        function (xgrid, rec) {
          var FRMmain = xgrid.up("window");
          var FRM = FRMmain.query("form")[0];
          var dtval = FRM.getValues(false, false, false, true);
          console.log(dtval);

          var ndata = {
            DEPTCODE: dtval.DEFCODE,
            MODULENAME: rec.data.MODULE_CODE,
          };
          var npopup = Ext.create("TDK.MODFINANCE.mdepartment.FRMdept_approval", {
            title: "Setting Approval (" + rec.data.MODULE_CODE + ")",
          });
          var GRIDsetting_approval = npopup.query("grid[pid=GRIDsetting_approval]")[0];
          var btsave_approve = npopup.query("button[pid=btsave_approve]")[0];
          btsave_approve.on("click", this.btsave_approve, this);
          GRIDsetting_approval.nvdata = ndata;
          GRIDsetting_approval.getStore().nvdata = ndata;
          return npopup.show();
        },
        this
      );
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
      var hasil = COMP.run.getservice(vconfig.service_api + "mdepartment/mdepartment", params, "POST", me.var_global.jwt);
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
      if (MAIN_dtval.DEFID === "") {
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
              data: Ext.encode(MAIN_dtval.DEFID),
              VUSERNAME: Ext.decode(this.var_global.vprofile)[0].USERNAME,
            });
            var hasil = COMP.run.getservice(vconfig.service_api + "mdepartment/mdepartment", params, "POST", me.var_global.jwt);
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

  btsave_approve: function (cmp) {
    try {
      var me = this;
      var FRMmain = cmp.up("window");
      var GRIDsetting_approval = FRMmain.query("grid[pid=GRIDsetting_approval]")[0];
      var dtkolom_kosong = [];
      var dtkolom_amount = [];
      var dtkolom_terbalik = [];
      var dtval = [];
      GRIDsetting_approval.getStore()
        .getDataSource()
        .each(function (record) {
          dtval.push(record.data);
          if (record.data.APPROVAL === "" || record.data.APPROVAL === null) {
            dtkolom_kosong.push(record.data);
          }
          if (parseFloat(record.data.MIN_AMOUNT) === 0 && parseFloat(record.data.MAX_AMOUNT) === 0) {
            dtkolom_amount.push(record.data);
          }
          if (parseFloat(record.data.MIN_AMOUNT) >= parseFloat(record.data.MAX_AMOUNT)) {
            dtkolom_terbalik.push(record.data);
          }
        });
      if (dtkolom_kosong.length > 0) {
        COMP.TipToast.msgbox("Error", "Periksa Kolom Approval, tidak boleh kosong", { cls: "danger", delay: 2000 });
        return false;
      }
      // if (dtkolom_amount.length > 0) {
      //   COMP.TipToast.msgbox(
      //     "Error",
      //     "Periksa Kolom Amount, tidak boleh kosong",
      //     { cls: "danger", delay: 2000 }
      //   );
      //   return false;
      // }
      // if (dtkolom_terbalik.length > 0) {
      //   COMP.TipToast.msgbox(
      //     "Error",
      //     "Periksa Kolom Amount, (Minimum harus lebih kecil dari Maximum)",
      //     { cls: "danger", delay: 2000 }
      //   );
      //   return false;
      // }

      Ext.MessageBox.show(
        {
          width: 500,
          title: "Konfirmasi",
          msg: "Konfirmasi Update User Approval",
          buttons: Ext.MessageBox.YESNO,
          defaultFocus: "no",
          scope: this,
          fn: function (btn, text) {
            if (btn === "yes") {
              var params = Ext.encode({
                method: "process_data",
                module: GRIDsetting_approval.nvdata.MODULENAME,
                vdata: Ext.encode(dtval),
                VUSERLOGIN: Ext.decode(this.var_global.vprofile)[0].USERLOGIN,
              });

              var hasil = COMP.run.getservice(vconfig.service_api + "mdepartment/mdepartment", params, "POST", me.var_global.jwt);
              hasil.then(function (content) {
                var val = Ext.decode(content, true)[0];
                if (val.success === "true") {
                  COMP.TipToast.msgbox("success", val.message, {
                    cls: "success",
                    delay: 3000,
                  });
                  FRMmain.close();
                } else {
                  COMP.TipToast.msgbox("Error", val.message, {
                    cls: "danger",
                    delay: 3000,
                  });
                }
              }, this);
            }
          },
          icon: Ext.MessageBox.QUESTION,
          maskClickAction: false,
        },
        this
      );
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
