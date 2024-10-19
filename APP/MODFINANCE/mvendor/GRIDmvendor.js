Ext.define("TDK.MODFINANCE.mvendor.GRIDmvendor", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDmvendor",
    reference: "GRIDmvendor",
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
        xtype:'grid',
        pid:'GRIDmvendor',
        emptyText: 'No Matching Records',
        plugins: ["filterfield"],
        autoScroll:true,
        flex:1,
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
            url: vconfig.service_api + "mvendor/mvendors",
            extraParams: {
              module: "read_data",
            },
            reader: {
              type: "json",
              rootProperty: "Rows",
              totalProperty: "TotalRows",
              successProperty: "success",
            },
          },
        },
        columns: [
          {xtype:'rownumberer', width: 50},
          {
            xtype: "actioncolumn",
            width: 35,
            align: "center",
            menuDisabled: true,
            sortable: false,
            items: [
              {
                icon: vconfig.getstyle + "icon/grid.png",
                handler: "btdetail_rows_click",
                tooltip: "Edit Data",
              },
            ],
          },
          {header: "CODE",dataIndex: 'SUPCODE',sortable: true,width: 80,filter:{xtype: 'textfield'}},
          {header: "SHORTNAME",dataIndex: 'SUPSNAME',sortable: true,width: 200,filter:{xtype: 'textfield'}},
          {header: "SUPPLIER",dataIndex: 'SUPNAME',sortable: true,width: 200,filter:{xtype: 'textfield'}},
          {header: "ADDRESS",dataIndex: 'SUPADDRESS',sortable: true,width: 300,filter:{xtype: 'textfield'}},
          {header: "PHONE 1",dataIndex: 'SUPPHONE1',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "PHONE 2",dataIndex: 'SUPPHONE2',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "CITY",dataIndex: 'SUPCITY',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "COUNTRY",dataIndex: 'SUPCOUNTRY',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "CODE AREA",dataIndex: 'SUPCODEAREA',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "POST CODE",dataIndex: 'SUPPOSTCODE',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "NPWP",dataIndex: 'SUPNPWP',sortable: true,width: 160,filter:{xtype: 'textfield'}},
          {header: "CONTACT",dataIndex: 'SUPCONTACT',sortable: true,width: 200,filter:{xtype: 'textfield'}},
          {header: "EMAIL",dataIndex: 'SUPEMAIL',sortable: true,width: 200,filter:{xtype: 'textfield'}},
          {header: "CREATE USER",dataIndex: 'SYSCREATEUSER',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "CREATE DATE",dataIndex: 'SYSCREATEDATE',sortable: true,width: 200,filter:{xtype: 'textfield'}},
          {header: "UPDATE USER",dataIndex: 'SYSUPDATEUSER',sortable: true,width: 100,filter:{xtype: 'textfield'}},
          {header: "UPDATE DATE",dataIndex: 'SYSUPDATEDATE',sortable: true,width: 200,filter:{xtype: 'textfield'}},
        ],
        bbar: {
          xtype: 'pagingtoolbar',
          displayInfo: true,
          displayMsg: 'Displaying topics {0} - {1} of {2}',
          emptyMsg: "No topics to display"
        }
      }
    ],
    dockedItems: [
      {
        xtype: "toolbar",
        dock: "top",
        items: [
          //
          {xtype: "tbspacer", width: 5},
          { xtype: "button", text: "Refresh", pid: "btrefresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data" },
          "-",
          { xtype: "button", text: "New Input", pid: "btnew", icon: vconfig.getstyle + "icon/add.png", tooltip: "New Input" },
          "->",
          {
            xtype: "button_download",
            pid: "btdownload",
            nvdata: {
              modelpath: "mvendor/mvendor",
              method: "download_file",
              title: "Download Vendor/Supplier",
              grid_pid: "GRIDmvendor",
            },
          },
        ],
        // other options....
      },
    ],
  });
  