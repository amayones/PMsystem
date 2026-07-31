Ext.define("TDK.MODADMIN.branch.GRIDbranch", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbranch",
  reference: "GRIDbranch",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: [],
  items: [
    {
      xtype: "grid",
      pid: "GRIDbranch",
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
          url: vconfig.service_api + "branch/branch",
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
        defaults: { sortable: true, filter: { xtype: "textfield" } },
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
                    var GRIDbranch = xgrid.up("GRIDbranch");
                    GRIDbranch.GRIDbranch_itemclick(xgrid, rowIndex, colIndex, e, a, rec);
                  } catch (ex) {
                    COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                  }
                },
                tooltip: "Document Details",
              },
            ],
          },
          { header: "ID", dataIndex: "ID", width: 100, hidden: true },
          { header: "KODE COMPANY", dataIndex: "KODE_COMPANY", hidden: true },
          { header: "KODE", dataIndex: "KODE", hidden: true },
          { header: "BRANCH NAME", dataIndex: "NAMA_BRANCH", flex: 1 },
          { header: "CITY", dataIndex: "KOTA", width: 150 },
          { header: "PROVINCE", dataIndex: "PROVINSI", width: 150 },
          { header: "PHONE", dataIndex: "PHONE", width: 150 },
          { header: "EMAIL", dataIndex: "EMAIL", width: 200 },
          { header: "ACTIVE", dataIndex: "ISACTIVE", width: 80 },
        ],
      },
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying Branch {0} - {1} of {2}",
        emptyMsg: "No Branch to display",
      },
    },
  ],

  // ====================================================
  // HANDLER AREA
  GRIDbranch_itemclick: function (xgrid, rowIndex, colIndex, e, a, rec) {
    try {
      var GRIDbranch = xgrid.up("GRIDbranch");

      var popup = Ext.create("TDK.MODADMIN.branch.FRMbranch", {});
      popup.branch = GRIDbranch;
      popup.isEdit = true;

      var FRM = popup.query("form")[0];

      var params = Ext.encode({
        method: "read_detail",
        ID: rec.get("ID"),
      });

      var hasil = COMP.run.getservice(vconfig.service_api + "branch/branch", params, "POST", localStorage.getItem("TDK_JWT"));

      hasil.then(function (content) {
        var val = Ext.decode(content, true);

        if (val.success === "true") {
          FRM.getForm().setValues(val.vheader);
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
