var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODREQUEST.settlement.FRMpopup_selectpr", {
  extend: "Ext.window.Window",
  alias: "widget.FRMpopup_selectpr",
  reference: "FRMpopup_selectpr",
  title: "Select Payment Request",
  modal: true,
  closeAction: "destroy",
  centered: true,
  width: mainpanel.getWidth() * 0.8,
  height: mainpanel.getHeight() * 0.75,
  layout: { type: "hbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyPadding: "0 0 0 0",
  items: [
    {
      xtype: "grid",
      pid: "GRIDpopup_selectpr",
      emptyText: "No Matching Records",
      plugins: ["filterfield"],
      flex: 1,
      store: {
        autoLoad: true,
        remoteSort: true,
        remoteFilter: true,
        pageSize: 20,
        fields: [
          { name: "DEPTCODE", type: "string" },
          { name: "DEPTNAME", type: "string" },
          { name: "PARTCODE", type: "string" },
          { name: "PARTNAME", type: "string" },
          { name: "BUDGET_TYPE", type: "string" },
          { name: "BUDGET_COA", type: "string" },
          { name: "RATE_USD", type: "float" },
          { name: "SALDO_USD", type: "float" },
          { name: "SALDO_IDR", type: "float" },
          { name: "HARGA_USD", type: "float" },
          { name: "HARGA_IDR", type: "float" },
          { name: "MAX_QTY", type: "float" },
          { name: "TOTAL_USD", type: "float" },
          { name: "TOTAL_IDR", type: "float" },
          {
            name: "PARTCOA",
            type: "string",
            calculate: function (data) {
              return data.BUDGET_COA;
            },
          },
        ],
        proxy: {
          type: "ajax",
          disableCaching: false,
          noCache: false,
          headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
          actionMethods: { read: "POST" },
          url: vconfig.service_api + "settlement/settlements",
          reader: {
            type: "json",
            rootProperty: "Rows",
            totalProperty: "TotalRows",
            successProperty: "success",
          },
        },
        listeners: {
          beforeload: function (store, operation, eOpts) {
            try {
              var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
              var vprofile = Ext.decode(TDK_PROFILE)[0];
              operation.setParams({
                method: "read_pending",
                DEPTCODE: vprofile.USERDEPT,
              });
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
          },
        },
      },
      columns: [
        { header: "DEPARTMENT", dataIndex: "PRDEPTNAME", sortable: true, width: 150, filter: { xtype: "textfield" } },
        { header: "DATE", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "PRNUMBER", dataIndex: "PRNUMBER", sortable: true, width: 100, filter: { xtype: "textfield" } },
        { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 100, filter: { xtype: "textfield" } },
        { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 200, filter: { xtype: "textfield" } },
        { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", sortable: true, width: 100, filter: { xtype: "textfield" } },
        { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },

        { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 80, filter: { xtype: "textfield" } },
        { header: "AMOUNT", dataIndex: "PRAMOUNT", sortable: true, align: "right", renderer: "formatamount", width: 150, filter: { xtype: "textfield" } },
      ],
      bbar: {
        xtype: "pagingtoolbar",
        displayInfo: true,
        displayMsg: "Displaying topics {0} - {1} of {2}",
        emptyMsg: "No topics to display",
      },
      // listeners: {
      //   itemdblClick: "GRIDpopup_selectpr_itemdblclick",
      // },
    },
  ],
});
