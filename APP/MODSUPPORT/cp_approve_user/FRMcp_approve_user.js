var mainpanel = Ext.ComponentQuery.query("mainpage")[0];
Ext.define("TDK.MODSUPPORT.cp_approve_user.FRMcp_approve_user", {
  extend: "Ext.window.Window",
  alias: "widget.FRMcp_approve_user",
  reference: "FRMcp_approve_user",
  modal: true,
  closeAction: "destroy",
  centered: true,
  controller: "Ccp_approve_user",
  title: "Setting Approval BY USER",
  width: mainpanel.getWidth() * 0.98,
  height: mainpanel.getHeight() * 0.98,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
  bodyBorder: false,
  items: [
    {
      xtype: "form",
      frame: false,
      border: false,
      bodyPadding: "5 5 5 5",
      fieldDefaults: {
        labelAlign: "left",
        labelWidth: 85,
      },
      items: [
        //
        { xtype: "numberfield", name: "USERID", hidden: true, value: 0 },
        { xtype: "textfield", name: "DTPROCESS", hidden: true, value: "" },
        { xtype: "textfield", name: "USERLOGIN", fieldLabel: "User Login", width: 200, fieldCls: "fieldlock", readOnly: true },
        { xtype: "textfield", name: "USERNAME", fieldLabel: "User Name", width: 400, fieldCls: "fieldlock", readOnly: true },
        { xtype: "textfield", name: "USEREMAIL", fieldLabel: "Email", width: 400, fieldCls: "fieldlock", readOnly: true },
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [
            { xtype: "textfield", name: "USERDEPT", fieldLabel: "Department", width: 170, fieldCls: "fieldlock", readOnly: true },
            { xtype: "textfield", margin: "0 0 0 5", name: "DEPTNAME", width: 300, fieldCls: "fieldlock", readOnly: true },
          ],
        },
        {
          xtype: "container",
          layout: "hbox",
          margin: "5 5 5 0",
          items: [
            { xtype: "textfield", name: "USERACTIVE", fieldLabel: "Status Aktif", width: 170, fieldCls: "fieldlock", readOnly: true },
            { xtype: "textfield", margin: "0 0 0 5", labelWidth: 50, name: "USERGROUP", fieldLabel: "Group", width: 170, fieldCls: "fieldlock", readOnly: true },
          ],
        },
      ],
    },
    {
      xtype: "tabpanel",
      plain: true,
      flex: 1,
      items: [
        //APPROVAL PR
        {
          title: "APPROVAL PR",
          xtype: "grid",
          pid: "GRIDapproval_pr",
          emptyText: "No Matching Records",
          autoScroll: true,
          sortable: false,
          flex: 1,
          store: {
            autoLoad: false,
            remoteSort: false,
            remoteFilter: false,
            pageSize: 0,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "cp_approve_user/cp_approve_users",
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
                  console.log(store.grid);
                  
                  var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
                  var vdt = FRM.getValues(false, false, false, true);
                  operation.setParams({
                    method: "read_approval_pr",
                    vdata: Ext.encode(vdt),
                  });
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          },
          plugins: [
            "filterfield",
            {
              ptype: "cellediting",
              clicksToEdit: 1,
            },
          ],
          columns: [
            { xtype: "rownumberer", width: 50 },
            {
              xtype: "actioncolumn",
              width: 35,
              align: "center",
              menuDisabled: true,
              items: [
                {
                  icon: vconfig.getstyle + "icon/delete.ico",
                  handler: "rowdelete_approvalitem_click",
                  tooltip: "Delete Row",
                },
              ],
            },
            { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "DEPTCODE" },
            {
              sortable: true,
              width: 250,
              filter: { xtype: "textfield" },
              header: "DEPTNAME",
              dataIndex: "DEPTNAME",
              editor: {
                xtype: "combobox",
                name: "CBODEPT",
                width: 200,
                displayField: "DEPTNAME",
                valueField: "DEPTNAME",
                fieldCls: "fieldinput",
                allowBlank: false,
                queryMode: "local",
                forceSelection: true,
                typeAhead: true,
                triggerAction: "all",
                minChars: 0,
                anyMatch: true,
                store: {
                  autoLoad: true,
                  remoteSort: false,
                  remoteFilter: false,
                  pageSize: 0,
                  fields: [],
                  proxy: {
                    type: "ajax",
                    disableCaching: false,
                    noCache: false,
                    headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                    actionMethods: { read: "POST" },
                    url: vconfig.service_api + "mdepartment/mdepartments",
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
                listeners: {
                  select: function (cmp, e) {
                    try {
                      var GRID = cmp.up("grid");
                      var sm = GRID.getSelectionModel();
                      var rs = sm.getSelection();
                      rs[0].set("DEPTCODE", e.data.DEPTCODE);
                      rs[0].set("DEPTNAME", e.data.DEPTNAME);
                      rs[0].commit();
                      return true;
                    } catch (ex) {}
                  },
                },
              },
            },
            {
              text: "KOLOM 1",
              columns: [
                {
                  sortable: true,
                  width: 120,
                  header: "APPROVAL",
                  dataIndex: "APPROVAL1",
                  editor: {
                    xtype: "combobox",
                    name: "CBOAPPROVAL1",
                    width: 200,
                    displayField: "DEFNAME",
                    valueField: "DEFNAME",
                    fieldCls: "fieldinput",
                    allowBlank: false,
                    queryMode: "local",
                    forceSelection: true,
                    typeAhead: true,
                    minChars: 0,
                    anyMatch: true,
                    value: "",
                    store: new Ext.data.Store({
                      data: [
                        //
                        { DEFNAME: "PR_APPROVAL1" },
                        { DEFNAME: "PR_APPROVAL2" },
                        { DEFNAME: "PR_APPROVAL3" },
                        { DEFNAME: "PR_APPROVAL4" },
                        { DEFNAME: "PR_APPROVAL5" },
                        { DEFNAME: "PR_APPROVAL6" },
                      
                      ],
                      fields: ["DEFCODE", "DEFVAL"],
                    }),
                  },
                },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MIN",
                //   dataIndex: "APPROVAL1_START",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_START",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MAX",
                //   dataIndex: "APPROVAL1_END",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_END",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
              ],
            },
            // {
            //   text: "KOLOM 2",
            //   columns: [
            //     {
            //       sortable: true,
            //       width: 120,
            //       header: "APPROVAL",
            //       dataIndex: "APPROVAL2",
            //       editor: {
            //         xtype: "combobox",
            //         name: "CBOAPPROVAL2",
            //         width: 200,
            //         displayField: "DEFNAME",
            //         valueField: "DEFNAME",
            //         fieldCls: "fieldinput",
            //         allowBlank: false,
            //         queryMode: "local",
            //         forceSelection: true,
            //         typeAhead: true,
            //         minChars: 0,
            //         anyMatch: true,
            //         value: "",
            //         store: new Ext.data.Store({
            //           data: [
            //             //
            //             { DEFNAME: "PR_APPROVAL1" },
            //             { DEFNAME: "PR_APPROVAL2" },
            //             { DEFNAME: "PR_APPROVAL3" },
            //             { DEFNAME: "PR_APPROVAL4" },
            //             { DEFNAME: "PR_APPROVAL5" },
                        
            //           ],
            //           fields: ["DEFCODE", "DEFVAL"],
            //         }),
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MIN",
            //       dataIndex: "APPROVAL2_START",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_START",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MAX",
            //       dataIndex: "APPROVAL2_END",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_END",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //   ],
            // },
          ],
          bbar: {
            xtype: "container",
            height: 20,
          },
          tbar: [
            //
            { xtype: "button", pid: "btaddData", text: "Add Data", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Data", handler: "btadd_approvalitem_click", modulname: "approval_pr" },
          ],
          listeners: {
            edit: "item_approval_edit",
          },
        },
        //APPROVAL ST
        {
          title: "APPROVAL SETTLEMENT",
          xtype: "grid",
          pid: "GRIDapproval_st",
          emptyText: "No Matching Records",
          autoScroll: true,
          sortable: false,
          flex: 1,
          store: {
            autoLoad: false,
            remoteSort: false,
            remoteFilter: false,
            pageSize: 0,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "cp_approve_user/cp_approve_users",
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
                  var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
                  var vdt = FRM.getValues(false, false, false, true);
                  operation.setParams({
                    method: "read_approval_st",
                    vdata: Ext.encode(vdt),
                  });
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          },
          plugins: [
            "filterfield",
            {
              ptype: "cellediting",
              clicksToEdit: 1,
            },
          ],
          columns: [
            { xtype: "rownumberer", width: 50 },
            {
              xtype: "actioncolumn",
              width: 35,
              align: "center",
              menuDisabled: true,
              items: [
                {
                  icon: vconfig.getstyle + "icon/delete.ico",
                  handler: "rowdelete_approvalitem_click",
                  tooltip: "Delete Row",
                },
              ],
            },
            { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "DEPTCODE" },
            {
              sortable: true,
              width: 250,
              filter: { xtype: "textfield" },
              header: "DEPTNAME",
              dataIndex: "DEPTNAME",
              editor: {
                xtype: "combobox",
                name: "CBODEPT",
                width: 200,
                displayField: "DEPTNAME",
                valueField: "DEPTNAME",
                fieldCls: "fieldinput",
                allowBlank: false,
                queryMode: "local",
                forceSelection: true,
                typeAhead: true,
                triggerAction: "all",
                minChars: 0,
                anyMatch: true,
                store: {
                  autoLoad: true,
                  remoteSort: false,
                  remoteFilter: false,
                  pageSize: 0,
                  fields: ["BTERM"],
                  proxy: {
                    type: "ajax",
                    disableCaching: false,
                    noCache: false,
                    headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                    actionMethods: { read: "POST" },
                    url: vconfig.service_api + "mdepartment/mdepartments",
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
                listeners: {
                  select: function (cmp, e) {
                    try {
                      var GRID = cmp.up("grid");
                      var sm = GRID.getSelectionModel();
                      var rs = sm.getSelection();
                      rs[0].set("DEPTCODE", e.data.DEPTCODE);
                      rs[0].set("DEPTNAME", e.data.DEPTNAME);
                      rs[0].commit();
                      return true;
                    } catch (ex) {}
                  },
                },
              },
            },
            {
              text: "KOLOM 1",
              columns: [
                {
                  sortable: true,
                  width: 120,
                  header: "APPROVAL",
                  dataIndex: "APPROVAL1",
                  editor: {
                    xtype: "combobox",
                    name: "CBOAPPROVAL1",
                    width: 200,
                    displayField: "DEFNAME",
                    valueField: "DEFNAME",
                    fieldCls: "fieldinput",
                    allowBlank: false,
                    queryMode: "local",
                    forceSelection: true,
                    typeAhead: true,
                    minChars: 0,
                    anyMatch: true,
                    value: "",
                    store: new Ext.data.Store({
                      data: [
                        //
                        { DEFNAME: "PR_APPROVAL1" },
                        { DEFNAME: "PR_APPROVAL2" },
                        { DEFNAME: "PR_APPROVAL3" },
                        { DEFNAME: "PR_APPROVAL4" },
                        
                       
                      ],
                      fields: ["DEFCODE", "DEFVAL"],
                    }),
                  },
                },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MIN",
                //   dataIndex: "APPROVAL1_START",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_START",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MAX",
                //   dataIndex: "APPROVAL1_END",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_END",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
              ],
            },
            // {
            //   text: "KOLOM 2",
            //   columns: [
            //     {
            //       sortable: true,
            //       width: 120,
            //       header: "APPROVAL",
            //       dataIndex: "APPROVAL2",
            //       editor: {
            //         xtype: "combobox",
            //         name: "CBOAPPROVAL2",
            //         width: 200,
            //         displayField: "DEFNAME",
            //         valueField: "DEFNAME",
            //         fieldCls: "fieldinput",
            //         allowBlank: false,
            //         queryMode: "local",
            //         forceSelection: true,
            //         typeAhead: true,
            //         minChars: 0,
            //         anyMatch: true,
            //         value: "",
            //         store: new Ext.data.Store({
            //           data: [
            //             //
            //             { DEFNAME: "PR_APPROVAL1" },
            //             { DEFNAME: "PR_APPROVAL2" },
            //             { DEFNAME: "PR_APPROVAL3" },
                       
            //           ],
            //           fields: ["DEFCODE", "DEFVAL"],
            //         }),
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MIN",
            //       dataIndex: "APPROVAL2_START",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_START",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MAX",
            //       dataIndex: "APPROVAL2_END",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_END",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //   ],
            // },
          ],
          bbar: {
            xtype: "container",
            height: 20,
          },
          tbar: [
            //
            { xtype: "button", pid: "btaddData", text: "Add Data", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Data", handler: "btadd_approvalitem_click", modulname: "approval_st" },
          ],
          listeners: {
            edit: "item_approval_edit",
          },
        },
        //RECEIPT VOUCHER
        {
          title: "RECEIPT VOUCHER",
          xtype: "grid",
          pid: "GRIDapproval_receipt",
          emptyText: "No Matching Records",
          autoScroll: true,
          sortable: false,
          flex: 1,
          store: {
            autoLoad: false,
            remoteSort: false,
            remoteFilter: false,
            pageSize: 0,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "cp_approve_user/cp_approve_users",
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
                  var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
                  var vdt = FRM.getValues(false, false, false, true);
                  operation.setParams({
                    method: "read_approval_receipt",
                    vdata: Ext.encode(vdt),
                  });
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          },
          plugins: [
            "filterfield",
            {
              ptype: "cellediting",
              clicksToEdit: 1,
            },
          ],
          columns: [
            { xtype: "rownumberer", width: 50 },
            {
              xtype: "actioncolumn",
              width: 35,
              align: "center",
              menuDisabled: true,
              items: [
                {
                  icon: vconfig.getstyle + "icon/delete.ico",
                  handler: "rowdelete_approvalitem_click",
                  tooltip: "Delete Row",
                },
              ],
            },
            { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "DEPTCODE" },
            {
              sortable: true,
              width: 250,
              filter: { xtype: "textfield" },
              header: "DEPTNAME",
              dataIndex: "DEPTNAME",
              editor: {
                xtype: "combobox",
                name: "CBODEPT",
                width: 200,
                displayField: "DEPTNAME",
                valueField: "DEPTNAME",
                fieldCls: "fieldinput",
                allowBlank: false,
                queryMode: "local",
                forceSelection: true,
                typeAhead: true,
                triggerAction: "all",
                minChars: 0,
                anyMatch: true,
                store: {
                  autoLoad: true,
                  remoteSort: false,
                  remoteFilter: false,
                  pageSize: 0,
                  fields: [],
                  proxy: {
                    type: "ajax",
                    disableCaching: false,
                    noCache: false,
                    headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                    actionMethods: { read: "POST" },
                    url: vconfig.service_api + "mdepartment/mdepartments",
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
                listeners: {
                  select: function (cmp, e) {
                    try {
                      var GRID = cmp.up("grid");
                      var sm = GRID.getSelectionModel();
                      var rs = sm.getSelection();
                      rs[0].set("DEPTCODE", e.data.DEPTCODE);
                      rs[0].set("DEPTNAME", e.data.DEPTNAME);
                      rs[0].commit();
                      return true;
                    } catch (ex) {}
                  },
                },
              },
            },
            {
              text: "KOLOM 1",
              columns: [
                {
                  sortable: true,
                  width: 120,
                  header: "APPROVAL",
                  dataIndex: "APPROVAL1",
                  editor: {
                    xtype: "combobox",
                    name: "CBOAPPROVAL1",
                    width: 200,
                    displayField: "DEFNAME",
                    valueField: "DEFNAME",
                    fieldCls: "fieldinput",
                    allowBlank: false,
                    queryMode: "local",
                    forceSelection: true,
                    typeAhead: true,
                    minChars: 0,
                    anyMatch: true,
                    value: "",
                    store: new Ext.data.Store({
                      data: [
                        //
                        { DEFNAME: "PR_APPROVAL1" },
                        { DEFNAME: "PR_APPROVAL2" },
                        { DEFNAME: "PR_APPROVAL3" },
                        { DEFNAME: "PR_APPROVAL4" },
                      
                      ],
                      fields: ["DEFCODE", "DEFVAL"],
                    }),
                  },
                },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MIN",
                //   dataIndex: "APPROVAL1_START",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_START",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MAX",
                //   dataIndex: "APPROVAL1_END",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_END",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
              ],
            },
            // {
            //   text: "KOLOM 2",
            //   columns: [
            //     {
            //       sortable: true,
            //       width: 120,
            //       header: "APPROVAL",
            //       dataIndex: "APPROVAL2",
            //       editor: {
            //         xtype: "combobox",
            //         name: "CBOAPPROVAL2",
            //         width: 200,
            //         displayField: "DEFNAME",
            //         valueField: "DEFNAME",
            //         fieldCls: "fieldinput",
            //         allowBlank: false,
            //         queryMode: "local",
            //         forceSelection: true,
            //         typeAhead: true,
            //         minChars: 0,
            //         anyMatch: true,
            //         value: "",
            //         store: new Ext.data.Store({
            //           data: [
            //             //
            //             { DEFNAME: "PR_APPROVAL1" },
            //             { DEFNAME: "PR_APPROVAL2" },
            //             { DEFNAME: "PR_APPROVAL3" },
            //           ],
            //           fields: ["DEFCODE", "DEFVAL"],
            //         }),
            //       },
            //     },
            //     // {
            //     //   sortable: true,
            //     //   width: 120,
            //     //   align: "right",
            //     //   renderer: "formatAmount",
            //     //   header: "MIN",
            //     //   dataIndex: "APPROVAL2_START",
            //     //   editor: {
            //     //     xtype: "numberfield",
            //     //     margin: "0 0 0 0",
            //     //     name: "INP_APPROVAL2_START",
            //     //     minValue: 0,
            //     //     hideTrigger: true,
            //     //     allowBlank: false,
            //     //   },
            //     // },
            //     // {
            //     //   sortable: true,
            //     //   width: 120,
            //     //   align: "right",
            //     //   renderer: "formatAmount",
            //     //   header: "MAX",
            //     //   dataIndex: "APPROVAL2_END",
            //     //   editor: {
            //     //     xtype: "numberfield",
            //     //     margin: "0 0 0 0",
            //     //     name: "INP_APPROVAL2_END",
            //     //     minValue: 0,
            //     //     hideTrigger: true,
            //     //     allowBlank: false,
            //     //   },
            //     // },
            //   ],
            // },
          ],
          bbar: {
            xtype: "container",
            height: 20,
          },
          tbar: [
            //
            { xtype: "button", pid: "btaddData", text: "Add Data", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Data", handler: "btadd_approvalitem_click", modulname: "approval_receipt" },
          ],
          listeners: {
            edit: "item_approval_edit",
          },
        },
        //SHORTAGE PAYMENT
        {
          title: "SHORTAGE PAYMENT",
          xtype: "grid",
          pid: "GRIDapproval_shortage",
          emptyText: "No Matching Records",
          autoScroll: true,
          sortable: false,
          flex: 1,
          store: {
            autoLoad: false,
            remoteSort: false,
            remoteFilter: false,
            pageSize: 0,
            proxy: {
              type: "ajax",
              disableCaching: false,
              noCache: false,
              headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
              actionMethods: { read: "POST" },
              url: vconfig.service_api + "cp_approve_user/cp_approve_users",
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
                  var FRM = Ext.ComponentQuery.query("FRMcp_approve_user form")[0];
                  var vdt = FRM.getValues(false, false, false, true);
                  operation.setParams({
                    method: "read_approval_shortage",
                    vdata: Ext.encode(vdt),
                  });
                } catch (ex) {
                  COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
                }
              },
            },
          },
          plugins: [
            "filterfield",
            {
              ptype: "cellediting",
              clicksToEdit: 1,
            },
          ],
          columns: [
            { xtype: "rownumberer", width: 50 },
            {
              xtype: "actioncolumn",
              width: 35,
              align: "center",
              menuDisabled: true,
              items: [
                {
                  icon: vconfig.getstyle + "icon/delete.ico",
                  handler: "rowdelete_approvalitem_click",
                  tooltip: "Delete Row",
                },
              ],
            },
            { sortable: true, width: 65, filter: { xtype: "textfield" }, header: "DEPT", dataIndex: "DEPTCODE" },
            {
              sortable: true,
              width: 250,
              filter: { xtype: "textfield" },
              header: "DEPTNAME",
              dataIndex: "DEPTNAME",
              editor: {
                xtype: "combobox",
                name: "CBODEPT",
                width: 200,
                displayField: "DEPTNAME",
                valueField: "DEPTNAME",
                fieldCls: "fieldinput",
                allowBlank: false,
                queryMode: "local",
                forceSelection: true,
                typeAhead: true,
                triggerAction: "all",
                minChars: 0,
                anyMatch: true,
                store: {
                  autoLoad: true,
                  remoteSort: false,
                  remoteFilter: false,
                  pageSize: 0,
                  fields: ["BTERM"],
                  proxy: {
                    type: "ajax",
                    disableCaching: false,
                    noCache: false,
                    headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                    actionMethods: { read: "POST" },
                    url: vconfig.service_api + "mdepartment/mdepartments",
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
                listeners: {
                  select: function (cmp, e) {
                    try {
                      var GRID = cmp.up("grid");
                      var sm = GRID.getSelectionModel();
                      var rs = sm.getSelection();
                      rs[0].set("DEPTCODE", e.data.DEPTCODE);
                      rs[0].set("DEPTNAME", e.data.DEPTNAME);
                      rs[0].commit();
                      return true;
                    } catch (ex) {}
                  },
                },
              },
            },
            {
              text: "KOLOM 1",
              columns: [
                {
                  sortable: true,
                  width: 120,
                  header: "APPROVAL",
                  dataIndex: "APPROVAL1",
                  editor: {
                    xtype: "combobox",
                    name: "CBOAPPROVAL1",
                    width: 200,
                    displayField: "DEFNAME",
                    valueField: "DEFNAME",
                    fieldCls: "fieldinput",
                    allowBlank: false,
                    queryMode: "local",
                    forceSelection: true,
                    typeAhead: true,
                    minChars: 0,
                    anyMatch: true,
                    value: "",
                    store: new Ext.data.Store({
                      data: [
                        //
                        { DEFNAME: "PR_APPROVAL1" },
                        { DEFNAME: "PR_APPROVAL2" },
                        { DEFNAME: "PR_APPROVAL3" },
                        { DEFNAME: "PR_APPROVAL4" },
                        { DEFNAME: "PR_APPROVAL5" },
                        { DEFNAME: "PR_APPROVAL6" },
                        
                       
                      ],
                      fields: ["DEFCODE", "DEFVAL"],
                    }),
                  },
                },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MIN",
                //   dataIndex: "APPROVAL1_START",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_START",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
                // {
                //   sortable: true,
                //   width: 120,
                //   align: "right",
                //   renderer: "formatAmount",
                //   header: "MAX",
                //   dataIndex: "APPROVAL1_END",
                //   editor: {
                //     xtype: "numberfield",
                //     margin: "0 0 0 0",
                //     name: "INP_APPROVAL1_END",
                //     minValue: 0,
                //     hideTrigger: true,
                //     allowBlank: false,
                //   },
                // },
              ],
            },
            // {
            //   text: "KOLOM 2",
            //   columns: [
            //     {
            //       sortable: true,
            //       width: 120,
            //       header: "APPROVAL",
            //       dataIndex: "APPROVAL2",
            //       editor: {
            //         xtype: "combobox",
            //         name: "CBOAPPROVAL2",
            //         width: 200,
            //         displayField: "DEFNAME",
            //         valueField: "DEFNAME",
            //         fieldCls: "fieldinput",
            //         allowBlank: false,
            //         queryMode: "local",
            //         forceSelection: true,
            //         typeAhead: true,
            //         minChars: 0,
            //         anyMatch: true,
            //         value: "",
            //         store: new Ext.data.Store({
            //           data: [
            //             //
            //             { DEFNAME: "PR_APPROVAL1" },
            //             { DEFNAME: "PR_APPROVAL2" },
            //             { DEFNAME: "PR_APPROVAL3" },
            //             { DEFNAME: "PR_APPROVAL4" },
            //             { DEFNAME: "PR_APPROVAL5" },
                       
            //           ],
            //           fields: ["DEFCODE", "DEFVAL"],
            //         }),
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MIN",
            //       dataIndex: "APPROVAL2_START",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_START",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //     {
            //       sortable: true,
            //       width: 120,
            //       align: "right",
            //       renderer: "formatAmount",
            //       header: "MAX",
            //       dataIndex: "APPROVAL2_END",
            //       editor: {
            //         xtype: "numberfield",
            //         margin: "0 0 0 0",
            //         name: "INP_APPROVAL2_END",
            //         minValue: 0,
            //         hideTrigger: true,
            //         allowBlank: false,
            //       },
            //     },
            //   ],
            // },
          ],
          bbar: {
            xtype: "container",
            height: 20,
          },
          tbar: [
            //
            { xtype: "button", pid: "btaddData", text: "Add Data", icon: vconfig.getstyle + "icon/add.png", tooltip: "Add Data", handler: "btadd_approvalitem_click", modulname: "approval_shortage" },
          ],
          listeners: {
            edit: "item_approval_edit",
          },
        },
      ],
    },
  ],
  tbar: [
    //
    "-",
    { xtype: "button", pid: "btrefresh", text: "Refresh", icon: vconfig.getstyle + "icon/update.ico", tooltip: "Refresh Data", handler: "btrefresh_tabapproval_click" },
  ],
  listeners: {
    afterlayout: function (cmp) {
      try {
        //
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
    beforeClose: function (formPanel) {
      try {
        var GRIDmain = Ext.ComponentQuery.query("GRIDcp_approve_user grid[pid=GRIDcp_approve_user]")[0];
        GRIDmain.getStore().load();
        GRIDmain.updateLayout();
      } catch (ex) {
        COMP.TipToast.msgbox("Error", ex.message, { cls: "danger", delay: 2000 });
      }
    },
  },
});
