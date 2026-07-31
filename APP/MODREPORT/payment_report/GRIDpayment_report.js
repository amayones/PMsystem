Ext.define("TDK.MODREPORT.payment_report.GRIDpayment_report", {
  extend: "Ext.form.Panel",
  alias: "widget.GRIDpayment_report",
  reference: "GRIDpayment_report",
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
          title: "Payment by Status",
          flex: 1,
          layout: {
            type: "vbox",
            align: "stretch",
          },
          items: [
            {
              xtype: "cartesian",
              pid: "CHARTpayment_report",
              flex: 1,
              store: {
                autoLoad: true,
                fields: ["NAMA_STATUS", "TOTAL", "TOTAL_AMOUNT", "OUTSTANDING"],
                proxy: {
                  type: "ajax",
                  headers: {
                    Authorization: "Bearer " + localStorage.getItem("TDK_JWT"),
                  },
                  actionMethods: {
                    read: "POST",
                  },
                  url: vconfig.service_api + "payment_report/payment_report",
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
                  title: "Amount",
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
                  yField: "TOTAL_AMOUNT",
                  tooltip: {
                    trackMouse: true,
                    renderer: function (toolTip, record) {
                      toolTip.setHtml(record.get("NAMA_STATUS") + "<br>Total: " + Ext.util.Format.number(record.get("TOTAL_AMOUNT"), "0,000") + "<br>Outstanding: " + Ext.util.Format.number(record.get("OUTSTANDING"), "0,000"));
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
      pid: "GRIDpayment_report",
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
          url: vconfig.service_api + "payment_report/payment_report",
          extraParams: { method: "read_data" },
          reader: { type: "json", rootProperty: "Rows", totalProperty: "TotalRows", successProperty: "success" },
        },
      },
      viewConfig: { enableTextSelection: true },
      columns: {
        defaults: { sortable: true, filter: { xtype: "textfield" } },
        items: [
          { xtype: "rownumberer", width: 50, filter: false },
          { header: "INVOICE NO", dataIndex: "INVOICE_NO", width: 140 },
          { header: "PROJECT", dataIndex: "NAMA_PROJECT", width: 220 },
          { header: "INVOICE DATE", dataIndex: "INVOICE_DATE", width: 120, renderer: "formatDate" },
          { header: "DUE DATE", dataIndex: "DUE_DATE", width: 120, renderer: "formatDate" },
          { header: "INVOICE AMOUNT", dataIndex: "INVOICE_AMOUNT", width: 150, align: "right", renderer: "formatNumber" },
          { header: "PAID AMOUNT", dataIndex: "PAID_AMOUNT", width: 150, align: "right", renderer: "formatNumber" },
          { header: "OUTSTANDING", dataIndex: "OUTSTANDING", width: 150, align: "right", renderer: "formatNumber" },
          { header: "STATUS", dataIndex: "NAMA_STATUS", width: 110 },
          { header: "LAST PAYMENT", dataIndex: "LAST_PAYMENT_DATE", width: 120, renderer: "formatDate" },
          { header: "DESCRIPTION", dataIndex: "DESCRIPTION", flex: 1 },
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
