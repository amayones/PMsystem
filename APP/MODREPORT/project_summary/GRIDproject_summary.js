Ext.define("TDK.MODREPORT.project_summary.GRIDproject_summary", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDproject_summary",
  reference: "GRIDproject_summary",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: ["Ext.chart.PolarChart", "Ext.chart.CartesianChart"],
  items: [
    {
      xtype: "container",
      height: 300,
      layout: {
        type: "hbox",
        align: "stretch",
      },
      items: [
        {
          xtype: "panel",
          title: "Budget vs Payment",
          flex: 1,
          layout: {
            type: "vbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "container",
              height: 28,
              layout: {
                type: "hbox",
                align: "middle",
              },
              padding: "5 10",

              items: [
                {
                  xtype: "component",
                  html: '<span style="display:inline-block;width:12px;height:12px;background:#94B000;border-radius:2px;margin-right:5px;"></span> Budget',
                },
                {
                  xtype: "component",
                  margin: "0 0 0 20",
                  html: '<span style="display:inline-block;width:12px;height:12px;background:#1F67A6;border-radius:2px;margin-right:5px;"></span> Payment',
                },
              ],
            },

            {
              xtype: "cartesian",
              pid: "CHARTproject_summary",
              flex: 1,

              store: {
                autoLoad: true,
                fields: ["PROJECT", "BUDGET", "PAYMENT"],
                proxy: {
                  type: "ajax",
                  headers: {
                    Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                  },
                  actionMethods: {
                    read: "POST",
                  },
                  url: vconfig.service_api + "project_summary/project_summary",
                  extraParams: {
                    method: "read_dashboard",
                  },
                  reader: {
                    type: "json",
                    rootProperty: "budget",
                  },
                },
              },

              axes: [
                {
                  type: "numeric",
                  position: "left",
                },
                {
                  type: "category",
                  position: "bottom",
                  fields: ["PROJECT"],
                  label: {
                    rotate: { degrees: -35 },
                    fontSize: 10,
                  },
                },
              ],

              series: [
                {
                  type: "bar",
                  xField: "PROJECT",
                  yField: ["BUDGET", "PAYMENT"],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      xtype: "grid",
      pid: "GRIDproject_summary",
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
          url: vconfig.service_api + "project_summary/project_summary",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "CODE", dataIndex: "KODE", width: 110 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 220 },
          { header: "STATUS", dataIndex: "KODE_STATUS", width: 130 },
          { header: "PROJECT MANAGER", dataIndex: "NAMA_MANAGER", width: 160 },
          { header: "START DATE", dataIndex: "START_DATE", width: 110 },
          { header: "END DATE", dataIndex: "END_DATE", width: 110 },
          { header: "TOTAL SCHEDULE", dataIndex: "TOTAL_SCHEDULE", width: 120, align: "center" },
          { header: "DONE SCHEDULE", dataIndex: "DONE_SCHEDULE", width: 120, align: "center" },
          { header: "TOTAL TASK", dataIndex: "TOTAL_TASK", width: 100, align: "center" },
          { header: "AVG PROGRESS (%)", dataIndex: "AVG_PROGRESS", width: 130, align: "center" },
          { header: "TOTAL BUG", dataIndex: "TOTAL_BUG", width: 100, align: "center" },
          { header: "CLOSED BUG", dataIndex: "CLOSED_BUG", width: 100, align: "center" },
          { header: "TOTAL BUDGET", dataIndex: "TOTAL_BUDGET", width: 150, align: "right" },
          { header: "TOTAL INVOICE", dataIndex: "TOTAL_INVOICE", width: 150, align: "right" },
          { header: "TOTAL PAYMENT", dataIndex: "TOTAL_PAYMENT", width: 150, align: "right" },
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
});
