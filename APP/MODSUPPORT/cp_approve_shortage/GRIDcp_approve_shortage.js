Ext.define("TDK.MODSUPPORT.cp_approve_shortage.GRIDcp_approve_shortage", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDcp_approve_shortage",
    reference: "GRIDcp_approve_shortage",
    frame: false,
    border: false,
    layout: { type: "vbox", pack: "start", align: "stretch" },
    requires: [],
    items: [
      {
        xtype: "grid",
        pid: "GRIDcp_approve_shortage",
        emptyText: "No Matching Records",
        autoScroll: true,
        border: false,
        frame: false,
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
            url: vconfig.service_api + "cp_approve_shortage/cp_approve_shortages",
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
  
        plugins: ["filterfield"],
        viewConfig: {
          enableTextSelection: true,
        },
        columns: [
          { xtype: "rownumberer", width: 50 },
          { sortable: true, width: 150, filter: { xtype: "textfield" }, header: "USERNAME", dataIndex: "USERNAME" },
          { sortable: true, width: 70, filter: { xtype: "textfield" }, header: "USERLOGIN", dataIndex: "USERLOGIN" },
          { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "DEPTCODE" },
          { sortable: true, width: 200, filter: { xtype: "textfield" }, header: "DEPTNAME", dataIndex: "DEPTNAME" },
          {
            text: "KOLOM 1",
            columns: [
              { sortable: true, width: 100, header: "APPROVAL", dataIndex: "APPROVAL1" },
            ],
          },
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
        height: 30,
        dock: "top",
        items: [
          "-", //
          { xtype: "tbspacer", width: 5 },
          { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
          "->",
          {
            xtype: "button_download",
            pid: "btdownload",
            nvdata: {
              modelpath: "cp_approve_shortage/cp_approve_shortage",
              method: "download_file",
              title: "Download Approve Shortage",
              grid_pid: "GRIDcp_approve_shortage",
            },
          },
        ],
        // other options....
      },
    ],
  });
  