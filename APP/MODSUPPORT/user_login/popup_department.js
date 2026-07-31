var mainpanel = Ext.ComponentQuery.query("mainpage")[0];

Ext.define("TDK.MODSUPPORT.user_login.popup_department", {
  extend: "Ext.window.Window",
  alias: "widget.popup_department",
  reference: "popup_department",

  modal: true,
  title: "Pilih Department",
  closeAction: "destroy",
  centered: true,

  width: mainpanel.getWidth() * 0.45,
  height: mainpanel.getHeight() * 0.545,

  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,

  layout: {
    type: "hbox",
    pack: "start",
    align: "stretch",
  },

  items: [
    {
      xtype: "grid",
      pid: "grid_popup_department",
      flex: 1,

      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,

      store: {
        autoLoad: false,
        proxy: {
          type: "ajax",
          headers: {
            Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
          },
          actionMethods: {
            read: "POST",
          },
          url: vconfig.service_api + "user_login/user_login",
          extraParams: {
            method: "read_department",
          },
          reader: {
            type: "json",
            rootProperty: "Rows",
          },
        },
      },

      selModel: {
        selType: "checkboxmodel",
        injectCheckbox: 0,
        mode: "SINGLE",
        allowDeselect: true,
      },

      columns: {
        defaults: {
          sortable: true,
          filter: {
            xtype: "textfield",
          },
        },

        items: [
          { xtype: "rownumberer", width: 40, filter: false },
          { header: "KODE", dataIndex: "KODE", width: 150, hidden: true },
          { header: "DEPARTMENT", dataIndex: "NAMA_DEPARTMENT", flex: 1 },
        ],
      },

      dockedItems: [
        {
          xtype: "toolbar",
          dock: "top",

          items: [
            "-",
            {
              xtype: "button",
              text: "Pilih Department",
              icon: vconfig.getstyle + "icon/check.png",

              handler: function (btn) {
                try {
                  btn.up("popup_department").handler_btconfirm_click(btn);
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, {
                    cls: "danger",
                    delay: 2000,
                  });
                }
              },
            },
          ],
        },
      ],
    },
  ],

  // ==========================================================
  // HANDLER

  handler_btconfirm_click: function (btn) {
    try {
      var popup = btn.up("popup_department");
      var grid = popup.query("grid[pid=grid_popup_department]")[0];
      var FRMuser_login = popup.FRMuser_login;

      var selected = grid.getSelectionModel().getSelection();

      if (selected.length === 0) {
        COMP.TipToast.msgbox("Error", "Pilih minimal 1 Department", { cls: "danger", delay: 2000 });
        return;
      }

      var GRIDdetail = FRMuser_login.query("grid[pid=FRMuser_login]")[0];

      var data = [];

      Ext.Array.each(selected, function (rec) {
        data.push(rec.data);
      });

      GRIDdetail.getStore().loadData(data);

      popup.close();
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },

  // ==========================================================
  // LOAD DATA

  loadDepartment: function () {
    var popup = this;
    var grid = popup.query("grid[pid=grid_popup_department]")[0];
    var store = grid.getStore();
    var FRMuser_login = popup.FRMuser_login;

    store.getProxy().setExtraParams({
      method: "read_department",
    });

    store.load({
      callback: function () {
        if (!FRMuser_login) return;

        var GRIDdetail = FRMuser_login.query("grid[pid=FRMuser_login]")[0];

        var existingKode = [];

        GRIDdetail.getStore().each(function (rec) {
          existingKode.push(rec.get("KODE"));
        });

        if (existingKode.length === 0) return;

        var toSelect = [];

        store.each(function (rec) {
          if (Ext.Array.contains(existingKode, rec.get("KODE"))) {
            toSelect.push(rec);
          }
        });

        grid.getSelectionModel().select(toSelect);
      },
    });
  },
});
