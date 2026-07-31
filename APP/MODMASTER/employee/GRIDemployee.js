Ext.define("TDK.MODMASTER.employee.GRIDemployee", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDemployee",
  reference: "GRIDemployee",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [], 
  items: [
    {
      xtype: "grid",
      pid: "GRIDemployee",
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
          url: vconfig.service_api + "employee/employee",
          extraParams: { method: "read_data" },
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
      },
      viewConfig: { enableTextSelection: true },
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
                    var GRIDemployee = xgrid.up("GRIDemployee");
                    GRIDemployee.GRIDemployee_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
                tooltip: "Employee Details",
              },
            ],
          },
          { header: "ID",            dataIndex: "ID",            width: 60,  hidden: true },
          { header: "NIK",           dataIndex: "NIK",           width: 120, hidden: true },
          { header: "NAMA EMPLOYEE", dataIndex: "NAMA_EMPLOYEE", width: 220 },
          { header: "EMAIL",         dataIndex: "EMAIL",         width: 180 },
          { header: "PHONE",         dataIndex: "PHONE",         width: 120 },
          { header: "JABATAN",       dataIndex: "JABATAN",       width: 150 },
          { header: "COMPANY",       dataIndex: "KODE_COMPANY",  width: 100 },
          { header: "BRANCH",        dataIndex: "KODE_BRANCH",   width: 100 },
          { header: "TGL MASUK",     dataIndex: "TANGGAL_MASUK", width: 110, renderer: "formatDate" },
          { header: "ACTIVE",        dataIndex: "ISACTIVE",      width: 80  },
          { header: "USER GROUP",     dataIndex: "USERGROUP",     width: 120 },
          { header: "CREATE USER",   dataIndex: "CREATEUSER",    width: 100 },
          { header: "CREATE DATE",   dataIndex: "CREATEDATE",    width: 150, renderer: "formatDate" },
          { header: "UPDATE USER",   dataIndex: "UPDATEUSER",    width: 100 },
          { header: "UPDATE DATE",   dataIndex: "UPDATEDATE",    width: 150, renderer: "formatDate" },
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
  GRIDemployee_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDemployee = xgrid.up("GRIDemployee");

      var popup = Ext.create("TDK.MODMASTER.employee.FRMemployee", {});
      popup.employee = GRIDemployee;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "employee/employee", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          FRM.getForm().setValues(val.vheader);

          // load skill grid
          var GRIDskill_matrix = popup.query("grid[pid=GRIDskill_matrix]")[0];
          GRIDskill_matrix.getStore().loadData(val.vskill || []);

          // load technology grid
          var GRIDtech_matrix = popup.query("grid[pid=GRIDtech_matrix]")[0];
          GRIDtech_matrix.getStore().loadData(val.vtechnology || []);

          // trigger cascade: load branch sesuai company
          var cbCompany = popup.query("combobox[name=KODE_COMPANY]")[0];
          var cbBranch  = popup.query("combobox[name=KODE_BRANCH]")[0];
          if (val.vheader.KODE_COMPANY) {
            cbBranch.getStore().load({
              params: { method: "read_branch", KODE_COMPANY: val.vheader.KODE_COMPANY },
            });
          }

          popup.show();
        } else {
          COMP.TipToast.msgbox("Error", val.message, { cls: "danger", delay: 3000 });
        }
      });
    } catch (ex) {
      COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
    }
  },
});
