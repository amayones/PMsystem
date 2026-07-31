Ext.define("TDK.MODREPORT.testing_report.GRIDtesting_report", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtesting_report",
  reference: "GRIDtesting_report",
  frame: false,
  border: false,
  autoScroll: true,
  layout: { type: "vbox", pack: "start", align: "stretch" },
  requires: ["Ext.chart.PolarChart", "Ext.chart.CartesianChart",],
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
              title: "Test Case Results",
              flex: 1,
              layout: {
                type: "vbox",
                align: "stretch",
              },
              items: [
                {
                  xtype: "cartesian",
                  pid: "CHARTtesting_report",
                  flex: 1,
                  store: {
                    autoLoad: true,
                    fields: ["RESULT_STATUS", "TOTAL"],
                    proxy: {
                      type: "ajax",
                      headers: {
                        Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                      },
                      actionMethods: {
                        read: "POST",
                      },
                      url: vconfig.service_api + "testing_report/testing_report",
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
                      title: "Total Test Cases",
                    },
                    {
                      type: "category",
                      position: "bottom",
                      fields: ["RESULT_STATUS"],
                      title: "Result",
                      label: {
                        rotate: { degrees: -35 },
                        fontSize: 10,
                      },
                    },
                  ],
              series: [
                {
                  type: "bar",
                  xField: "RESULT_STATUS",
                  yField: "TOTAL",
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml(
                        "Result: " + record.get("RESULT_STATUS") +
                          "<br>Total: " + record.get("TOTAL")
                      );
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
      pid: "GRIDtesting_report",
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
          url: vconfig.service_api + "testing_report/testing_report",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "TASK NO",        dataIndex: "TASKNO",         width: 120 },
          { header: "PROJECT",        dataIndex: "NAMA_PROJECT",   width: 200 },
          { header: "MILESTONE",      dataIndex: "NAMA_MILESTONE", width: 150 },
          { header: "ACTIVITY",       dataIndex: "ACTIVITY",       width: 180 },
          { header: "TASK NAME",      dataIndex: "TASKNAME",       width: 200 },
          { header: "START DATE",     dataIndex: "STARTDATE",      width: 110 },
          { header: "DUE DATE",        dataIndex: "DUEDATE",        width: 110 },
          { header: "TOTAL TESTCASE", dataIndex: "TOTAL_TESTCASE", width: 130, align: "center" },
          { header: "TC PASS",        dataIndex: "TC_PASS",        width: 100, align: "center" },
          { header: "TC FAIL",        dataIndex: "TC_FAIL",        width: 100, align: "center" },
          { header: "TC NOTRUN",      dataIndex: "TC_NOTRUN",      width: 110, align: "center" },
          { header: "TOTAL BUG",      dataIndex: "TOTAL_BUG",      width: 100, align: "center" },
          { header: "BUG CRITICAL",   dataIndex: "BUG_CRITICAL",   width: 120, align: "center" },
          { header: "BUG HIGH",       dataIndex: "BUG_HIGH",       width: 100, align: "center" },
          { header: "BUG MEDIUM",     dataIndex: "BUG_MEDIUM",     width: 110, align: "center" },
          { header: "BUG LOW",        dataIndex: "BUG_LOW",        width: 100, align: "center" },
          { header: "BUG CLOSED",     dataIndex: "BUG_CLOSED",     width: 110, align: "center" },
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
