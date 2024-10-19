Ext.define("TDK.MODREQUEST.approval_shortage.GRIDapproval_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDapproval_shortage",
    reference: "GRIDapproval_shortage",
    frame: false,
    border: true,
    layout: { type: "vbox", pack: "start", align: "stretch" },
    requires: [],
    fieldDefaults: {
      labelAlign: "left",
      labelWidth: 90,
      margin: "0 10 5 0",
    },
    items: [
      {
        xtype: "grid",
        pid: "GRIDapproval_shortage",
        emptyText: "No Matching Records",
        plugins: ["filterfield", "gridexporter"],
        autoScroll: true,
        flex: 1,
        store: {
          autoLoad: true,
          remoteSort: true,
          remoteFilter: true,
          pageSize: 0,
          proxy: {
            type: "ajax",
            disableCaching: false,
            noCache: false,
            headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
            actionMethods: { read: "POST" },
            url: vconfig.service_api + "approval_shortage/approval_shortages",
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
          listeners: {
            beforeload: function (store, operation, eOpts) {
              try {
                var TDK_PROFILE = localStorage.getItem("TDK_PROFILE");
                var vprofile = Ext.decode(TDK_PROFILE)[0];
                operation.setParams({
                  method: "process_approval",
                  module: "read_SHORTAGE",
                  vdata: "{}",
                  vitem: "{}",
                });
              } catch (ex) {
                COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
              }
            },
          },
        },
        columns: [
          { xtype: "rownumberer", width: 40 },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: "GRIDapproval_shortage_itemclick",
                tooltip: "Document Details",
              },
            ],
          },
          { header: "INFORMATION", dataIndex: "SETLE_STATUS", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "PR NO", dataIndex: "PRNUMBER", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "PR DATE", dataIndex: "PRDATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
          { header: "SETTLE NO", dataIndex: "SETLE_NUMBER", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "SETTLE DATE", dataIndex: "SETLE_DATE", sortable: true, width: 80, filter: { xtype: "textfield" } },
          { header: "SHORTAGE NO", dataIndex: "SHORTAGE_NUMBER", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "REMARK", dataIndex: "PRREMARK", sortable: true, width: 200, filter: { xtype: "textfield" } },
          { header: "CURR", dataIndex: "PRCURR", sortable: true, width: 50, filter: { xtype: "textfield" } },
          { header: "PR", dataIndex: "AMOUNT_PR", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "SETLE", dataIndex: "AMOUNT_SETLE", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "DIFF", dataIndex: "AMOUNT_DIFF", sortable: true, align: "right", renderer: "formatamount", width: 90, filter: { xtype: "textfield" } },
          { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", sortable: true, width: 90, filter: { xtype: "textfield" } },
          { header: "STATUS", dataIndex: "PRSTATUS", sortable: true, width: 65, filter: { xtype: "textfield" } },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", sortable: true, width: 190, filter: { xtype: "textfield" } },
          { header: "CREATED BY", dataIndex: "SYSCREATEUSER", sortable: true, width: 95, filter: { xtype: "textfield" } },
          { header: "CREATED DATE", dataIndex: "SYSCREATEDATER", sortable: true, width: 150, filter: { xtype: "textfield" } },
        ],
        bbar: {
          xtype: "pagingtoolbar",
          displayInfo: true,
          displayMsg: "Displaying topics {0} - {1} of {2}",
          emptyMsg: "No topics to display",
        },
      },
    ],
    dockedItems: [
      {
        xtype: "toolbar",
        dock: "top",
        items: [
          //
          {xtype: "tbspacer", width: 5},
          {xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
          "->",
        ],
        // other options....
      },
    ],
  });
  