Ext.define("TDK.MODREPORT.performance_dashboard.GRIDperformance_dashboard", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDperformance_dashboard",
  reference: "GRIDperformance_dashboard",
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
          title: "Performance by Project",
          flex: 1,
          layout: {
            type: "vbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "cartesian",
              pid: "CHARTperformance_dashboard",
              flex: 1,
              store: {
                autoLoad: true,
                fields: ["NAMA_PROJECT", "TOTAL_TASK", "TOTAL_HOURS", "AVG_PROGRESS", "TOTAL_BUG", "TOTAL_TC"],
                proxy: {
                  type: "ajax",
                  headers: {
                    Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                  },
                  actionMethods: {
                    read: "POST",
                  },
                  url: vconfig.service_api + "performance_dashboard/performance_dashboard",
                  extraParams: {
                    method: "read_chart",
                  },
                  reader: {
                    type: "json",
                    rootProperty: "Rows",
                  },
                },
              },
              axes: [
                {
                  type: "numeric",
                  position: "left",
                  title: "Hours",
                },
                {
                  type: "category",
                  position: "bottom",
                  fields: ["NAMA_PROJECT"],
                  title: "Project",
                  label: {
                    rotate: { degrees: -35 },
                    fontSize: 10,
                  },
                },
              ],
              series: [
                {
                  type: "bar",
                  xField: "NAMA_PROJECT",
                  yField: "TOTAL_HOURS",
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml(record.get("NAMA_PROJECT") + "<br>Total Task: " + record.get("TOTAL_TASK") + "<br>Hours: " + record.get("TOTAL_HOURS") + "<br>Avg Progress: " + record.get("AVG_PROGRESS") + "%");
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      xtype: "grid",
      pid: "GRIDperformance_dashboard",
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
          url: vconfig.service_api + "performance_dashboard/performance_dashboard",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "NIK", dataIndex: "NIK", width: 100 },
          { header: "EMPLOYEE", dataIndex: "NAMA_EMPLOYEE", width: 180 },
          { header: "JABATAN", dataIndex: "JABATAN", width: 160 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "TOTAL TASK", dataIndex: "TOTAL_TASK", width: 100, align: "center" },
          { header: "DONE TASK", dataIndex: "DONE_TASK", width: 100, align: "center" },
          { header: "ONGOING TASK", dataIndex: "ONGOING_TASK", width: 110, align: "center" },
          { header: "AVG PROGRESS", dataIndex: "AVG_PROGRESS", width: 120, align: "center", renderer: "formatPct" },
          { header: "TOTAL HOURS", dataIndex: "TOTAL_HOURS", width: 120, align: "right", renderer: "formatNumber" },
          { header: "TOTAL LOG", dataIndex: "TOTAL_LOG", width: 100, align: "center" },
          { header: "BUG REPORTED", dataIndex: "TOTAL_BUG", width: 110, align: "center" },
          { header: "TC EXECUTED", dataIndex: "TOTAL_TC", width: 110, align: "center" },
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
