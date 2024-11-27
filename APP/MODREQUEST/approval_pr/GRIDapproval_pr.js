Ext.define("TDK.MODREQUEST.approval_pr.GRIDapproval_pr", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDapproval_pr",
  reference: "GRIDapproval_pr",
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
      pid: "GRIDapproval_pr",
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
          url: vconfig.service_api + "approval_pr/approval_prs",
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
                module: "read_PR",
                vdata: "{}",
                vitem: "{}",
              });
            } catch (ex) {
              COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
            }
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
          { xtype: "rownumberer", width: 40, filter: false },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            filter: false,

            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: "GRIDapproval_pr_itemclick",
                tooltip: "Document Details",
              },
            ],
          },
          { header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "REMARK", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "AMOUNT", dataIndex: "PRAMOUNT", align: "right", renderer: "formatamount", width: 90 },
          { header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 180 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 100 },
          { header: "CREATE BY", dataIndex: "SYSCREATEUSER", width: 95 },
          { header: "CREATE DATE", dataIndex: "SYSCREATEDATE", width: 150 },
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
  dockedItems: [
    {
      xtype: "toolbar",
      dock: "top",
      items: [
        //
        { xtype: "tbspacer", width: 5 },
        { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
        "->",
      ],
      // other options....
    },
  ],
});
  