Ext.define("TDK.MODFINANCE.rpt_dept.GRIDrpt_dept", {
    extend: "Ext.form.Panel",
    alias: "widget.GRIDrpt_dept",
    reference: "GRIDrpt_dept",
    frame: false,
    border: true,
    autoScroll: true,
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
        pid:'GRIDrpt_dept',
        emptyText: 'No Matching Records',
        plugins: ['filterfield','gridexporter'],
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
            url: vconfig.service_api + "rpt_dept/rpt_depts",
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
        // columns: [
        //   {xtype:'rownumberer', width: 50},
        //   {
        //     columns:[
        //       {header: "KODE",dataIndex: 'CTCODE',sortable: true,width: 80,filter:{xtype: 'textfield'}},
        //       {header: "COST CENTER",dataIndex: 'CTNAME',sortable: true,width: 200,filter:{xtype: 'textfield'}},
        //       {header: "DESCRIPTION",dataIndex: 'CTDESC',sortable: true,width: 200,filter:{xtype: 'textfield'}},
        //       {header: "CREATE USER",dataIndex: 'SYSCREATEUSER',sortable: true,width: 100,filter:{xtype: 'textfield'}},
        //       {header: "CREATE DATE",dataIndex: 'SYSCREATEDATE',sortable: true,width: 200,filter:{xtype: 'textfield'}},
        //       {header: "UPDATE USER",dataIndex: 'SYSUPDATEUSER',sortable: true,width: 100,filter:{xtype: 'textfield'}},
        //       {header: "UPDATE DATE",dataIndex: 'SYSUPDATEDATE',sortable: true,width: 200,filter:{xtype: 'textfield'}},
        //     ]
        //   },
        // ],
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
            xtype: "button",
            pid: "btdownload",
            text: "Download",
            icon: vconfig.getstyle + "icon/Excel.ico",
            tooltip: "Download",
            handler: function (cmp) {
              try {
                //
                var FRM = cmp.up().up();
                var GRID = FRM.query("grid[pid=GRIDrpt_dept]")[0];
                var cfg = Ext.merge({
                  fileName: "Report By Departement.xlsx",
                  includeGroups: false,
                  includeSummary: false,
                });
                var progressMsg = Ext.MessageBox.show({
                  msg: "Processing...",
                  progressText: "Process...",
                  width: 300,
                  wait: true,
                  animateTarget: FRM,
                });
                Ext.defer(function () {
                  GRID.saveDocumentAs(cfg);
                  progressMsg.hide();
                }, 2000);
              } catch (ex) {
                //
              }
            },
          },
        ],
        // other options....
      },
    ],
  });
  