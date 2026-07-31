Ext.define("TDK.MODREPORT.bug_report.GRIDbug_report", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDbug_report",
  reference: "GRIDbug_report",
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
          title: "Bug by Status",
          flex: 1,
          layout: {
            type: "vbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "cartesian",
              pid: "CHARTbug_report",
              flex: 1,
              store: {
                autoLoad: true,
                fields: ["NAMA_STATUS", "TOTAL"],
                proxy: {
                  type: "ajax",
                  headers: {
                    Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                  },
                  actionMethods: {
                    read: "POST",
                  },
                  url: vconfig.service_api + "bug_report/bug_report",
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
                  title: "Total Bugs",
                },
                {
                  type: "category",
                  position: "bottom",
                  fields: ["NAMA_STATUS"],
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
                  xField: "NAMA_STATUS",
                  yField: "TOTAL",
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml("Status: " + record.get("NAMA_STATUS") + "<br>Total: " + record.get("TOTAL"));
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
      pid: "GRIDbug_report",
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
          url: vconfig.service_api + "bug_report/bug_report",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "BUG NO", dataIndex: "BUGNO", width: 110 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 200 },
          { header: "MILESTONE", dataIndex: "NAMA_MILESTONE", width: 150 },
          { header: "ACTIVITY", dataIndex: "ACTIVITY", width: 180 },
          { header: "TITLE", dataIndex: "TITLE", width: 200 },
          { header: "SEVERITY", dataIndex: "SEVERITY", width: 100 },
          { header: "PRIORITY", dataIndex: "NAMA_PRIORITY", width: 100 },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
          { header: "REPORTER", dataIndex: "NAMA_REPORTER", width: 150 },
          {
            header: "BUG DATE",
            dataIndex: "BUGDATE",
            width: 110,
            renderer: function (v) {
              return v ? moment(v).format("YYYY-MM-DD") : "";
            },
          },
          {
            header: "TARGET DATE",
            dataIndex: "TARGETDATE",
            width: 110,
            renderer: function (v) {
              return v ? moment(v).format("YYYY-MM-DD") : "";
            },
          },
          {
            header: "ACTUAL DATE",
            dataIndex: "ACTUALDATE",
            width: 110,
            renderer: function (v) {
              return v ? moment(v).format("YYYY-MM-DD") : "";
            },
          },
          { header: "RESOLUTION", dataIndex: "RESOLUTION", flex: 1 },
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
