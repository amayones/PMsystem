Ext.define("TDK.MODREPORT.kpi_dashboard.GRIDkpi_dashboard", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDkpi_dashboard",
  reference: "GRIDkpi_dashboard",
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
          title: "Project Status Distribution",
          flex: 1,
          layout: {
            type: "vbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "cartesian",
              pid: "CHARTkpi_dashboard",
              flex: 1,
              store: {
                autoLoad: true,
                fields: ["KODE_STATUS", "TOTAL"],
                proxy: {
                  type: "ajax",
                  headers: {
                    Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                  },
                  actionMethods: {
                    read: "POST",
                  },
                  url: vconfig.service_api + "kpi_dashboard/kpi_dashboard",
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
                  title: "Total Projects",
                },
                {
                  type: "category",
                  position: "bottom",
                  fields: ["KODE_STATUS"],
                  title: "Status",
                  label: {
                    rotate: { degrees: -35 },
                    fontSize: 10,
                  },
                },
              ],
              series: [
                {
                  type: "bar",
                  xField: "KODE_STATUS",
                  yField: "TOTAL",
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml("Status: " + record.get("KODE_STATUS") + "<br>Total: " + record.get("TOTAL"));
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
      pid: "GRIDkpi_dashboard",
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
          url: vconfig.service_api + "kpi_dashboard/kpi_dashboard",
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
          { header: "TOTAL TASK", dataIndex: "TOTAL_TASK", width: 100, align: "center" },
          { header: "DONE TASK", dataIndex: "DONE_TASK", width: 100, align: "center" },
          { header: "ONGOING TASK", dataIndex: "ONGOING_TASK", width: 110, align: "center" },
          {
            header: "AVG PROGRESS",
            dataIndex: "AVG_TASK_PROGRESS",
            width: 120,
            align: "center",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0.00") + " %" : "0 %";
            },
          },
          { header: "TOTAL BUG", dataIndex: "TOTAL_BUG", width: 100, align: "center" },
          { header: "BUG OPEN", dataIndex: "BUG_OPEN", width: 100, align: "center" },
          { header: "BUG CLOSED", dataIndex: "BUG_CLOSED", width: 100, align: "center" },
          { header: "TOTAL TESTCASE", dataIndex: "TOTAL_TESTCASE", width: 120, align: "center" },
          { header: "TC PASS", dataIndex: "TESTCASE_PASS", width: 100, align: "center" },
          { header: "TC FAIL", dataIndex: "TESTCASE_FAIL", width: 100, align: "center" },
          {
            header: "TOTAL BUDGET",
            dataIndex: "TOTAL_BUDGET",
            width: 140,
            align: "right",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0,000") : "0";
            },
          },
          {
            header: "TOTAL INVOICE",
            dataIndex: "TOTAL_INVOICE",
            width: 140,
            align: "right",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0,000") : "0";
            },
          },
          {
            header: "TOTAL PAYMENT",
            dataIndex: "TOTAL_PAYMENT",
            width: 140,
            align: "right",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0,000") : "0";
            },
          },
          {
            header: "OUTSTANDING",
            dataIndex: "OUTSTANDING",
            width: 140,
            align: "right",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0,000") : "0";
            },
          },
          {
            header: "TOTAL HOURS",
            dataIndex: "TOTAL_HOURS",
            width: 120,
            align: "right",
            renderer: function (v) {
              return v ? Ext.util.Format.number(v, "0,000") : "0";
            },
          },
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
