Ext.define("TDK.MODAPPROVE.doc_shortage.GRIDdoc_shortage", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDdoc_shortage",
  reference: "GRIDdoc_shortage",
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
      pid: "GRIDdoc_shortage",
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
          url: vconfig.service_api + "doc_shortage/doc_shortages",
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
                handler: "GRIDdoc_shortage_itemclick",
                tooltip: "Document Details",
              },
            ],
          },
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            filter: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/paperclip.ico",
                handler: "GRIDdoc_shortage_historyclick",
                tooltip: "Document History",
              },
            ],
          },
          { header: "INFORMATION", dataIndex: "SETLE_STATUS", width: 90 },
          { header: "PR NO", dataIndex: "PRNUMBER", width: 90 },
          { header: "PR DATE", dataIndex: "PRDATE", width: 80 },
          { header: "SETTLE NO", dataIndex: "SETLE_NUMBER", width: 95 },
          { header: "SETTLE DATE", dataIndex: "SETLE_DATE", width: 80 },
          { header: "REMARK", dataIndex: "PRREMARK", width: 200 },
          { header: "CURR", dataIndex: "PRCURR", width: 50 },
          { header: "PR", dataIndex: "AMOUNT_PR", align: "right", renderer: "formatamount", width: 90 },
          { header: "SETLE", dataIndex: "AMOUNT_SETLE", align: "right", renderer: "formatamount", width: 90 },
          { header: "DIFF", dataIndex: "AMOUNT_DIFF", align: "right", renderer: "formatamount", width: 90 },
          { header: "PO/INVOICE", dataIndex: "PRPOINVOICE", width: 90 },
          { header: "STATUS", dataIndex: "PRSTATUS", width: 65 },
          { header: "SUPPLIER CODE", dataIndex: "PRSUPCODE", width: 95 },
          { header: "SUPPLIER NAME", dataIndex: "PRSUPNAME", width: 190 },
          { header: "APPROVAL STATUS", dataIndex: "STDOKUMEN", width: 250 },
          { header: "NOTE REVISE", dataIndex: "NOTE_REVISE", width: 200 },
          { header: "CREATED BY", dataIndex: "SYSCREATEUSER", width: 95 },
          { header: "CREATED DATE", dataIndex: "SYSCREATEDATE", width: 150 },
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
        {
          xtype: "button_download",
          pid: "btdownload",
          nvdata: {
            modelpath: "doc_shortage/doc_shortage",
            method: "download_file",
            title: "Download Shortage Payment Documents",
            grid_pid: "GRIDdoc_shortage",
          },
        },
      ],
      // other options....
    },
  ],
});
