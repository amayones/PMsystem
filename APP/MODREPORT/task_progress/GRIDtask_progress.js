Ext.define("TDK.MODREPORT.task_progress.GRIDtask_progress", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDtask_progress",
  reference: "GRIDtask_progress",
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
              title: "Task by Status",
              flex: 1,
              layout: {
                type: "vbox",
                align: "stretch",
              },
              items: [
                {
                  xtype: "cartesian",
                  pid: "CHARTtask_progress",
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
                      url: vconfig.service_api + "task_progress/task_progress",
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
                      title: "Total Tasks",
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
                      toolTip.setHtml(
                        "Status: " + record.get("NAMA_STATUS") +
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
      pid: "GRIDtask_progress",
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
          url: vconfig.service_api + "task_progress/task_progress",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "TASK NO",       dataIndex: "TASKNO",         width: 120 },
          { header: "PROJECT",       dataIndex: "NAMA_PROJECT",   width: 200 },
          { header: "MILESTONE",     dataIndex: "NAMA_MILESTONE", width: 150 },
          { header: "ACTIVITY",      dataIndex: "ACTIVITY",       width: 180 },
          { header: "TASK NAME",     dataIndex: "TASKNAME",       width: 200 },
          { header: "PRIORITY",      dataIndex: "NAMA_PRIORITY",  width: 100 },
          { header: "STATUS",        dataIndex: "NAMA_STATUS",    width: 110 },
          { header: "START DATE",    dataIndex: "STARTDATE",      width: 110, renderer: "formatDate" },
          { header: "DUE DATE",      dataIndex: "DUEDATE",        width: 110, renderer: "formatDate" },
          { header: "PROGRESS (%)",  dataIndex: "PROGRESS",       width: 110, align: "center" },
          { header: "ASSIGNEES",     dataIndex: "ASSIGNEES",      width: 200 },
          { header: "LAST LOG DATE", dataIndex: "LAST_LOG_DATE",  width: 120, renderer: "formatDate" },
          { header: "LAST NOTES",    dataIndex: "LAST_NOTES",     width: 200 },
          { header: "TOTAL HOURS",   dataIndex: "TOTAL_HOURS",    width: 110, align: "right", renderer: "formatNumber" },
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
