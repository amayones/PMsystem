Ext.define("TDK.MODSUPPORT.user_login.GRIDuser_login", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDuser_login",
  reference: "GRIDuser_login",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDuser_login",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      autoScroll: true,
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 20,
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "user_login/user_login",
          extraParams: {
            method: "read_data",
          },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
      },
      viewConfig: {
        enableTextSelection: true,
      },
      columns: {
        defaults: {
          sortable: true,
          filter: { xtype: "textfield" },
        },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            stopSelection: false,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: function (xgrid, rowIndex, colIndex, e, a, rec) {
                  try {
                    var GRIDuser_login = xgrid.up("GRIDuser_login");
                    GRIDuser_login.GRIDuser_login_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
                tooltip: "Document Details",
              },
            ],
          },
          { header: "ID", dataIndex: "ID", width: 100, hidden: true },
          { header: "USER", dataIndex: "USERLOGIN", width: 200 },
          { header: "NAME", dataIndex: "USERNAME", width: 200 },
          { header: "GROUP", dataIndex: "USERGROUP", width: 200 },
          { header: "DEPARTMENT", dataIndex: "DEPARTMENT", width: 100 },
          { header: "ACTIVE", dataIndex: "ACTIVE", width: 50 },
          { header: "CREATE USER", dataIndex: "CREATEUSER", width: 100 },
          { header: "CREATE DATE", dataIndex: "CREATEDATE", width: 200, renderer: "formatDate" },
          { header: "UPDATE USER", dataIndex: "UPDATEUSER", width: 100 },
          { header: "UPDATE DATE", dataIndex: "UPDATEDATE", width: 200, renderer: "formatDate" },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
    },
  ],

  // ====================================================
  // HANDLER AREA
  GRIDuser_login_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDuser_login = xgrid.up("GRIDuser_login");

      var popup = Ext.create("TDK.MODSUPPORT.user_login.FRMuser_login", {});
      popup.user_login = GRIDuser_login;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];
      var GRIDdetail = popup.query("grid[pid=FRMuser_login]")[0];

      var params = Ext.encode({
        method: "read_detail",
        USERLOGIN: rec.get("USERLOGIN"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "user_login/user_login", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          FRM.getForm().setValues(val.vheader);

          if (val.vdetail) {
            GRIDdetail.getStore().loadData(val.vdetail);
          }

          popup.show();
        } else {
          COMP.TipToast.msgbox("Error", val.message, {
            cls: "danger",
            delay: 3000,
          });
        }
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, {
        cls: "danger",
        delay: 2000,
      });
    }
  },
});
