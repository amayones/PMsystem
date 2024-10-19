Ext.define("TDK.APPROVAL.FRMapproval", {
  extend: "Ext.panel.Panel",
  alias: "widget.FRMapproval",
  reference: "FRMapproval",
  layout: { type: "border", pack: "start", align: "stretch" },
  border: false,
  items: [
    {
      region: "north",
      frame: false,
      border: false,
      width: 165,
      height: 63,
      bodyPadding: "5 5 5 5",
      layout: { type: "hbox", pack: "start", align: "stretch" },
      items: [
        {
          xtype: "container",
          width: 300,
          layout: { type: "vbox", pack: "start", align: "stretch" },
          items: [
            {
              xtype: "container",
              layout: "hbox",
              items: [{ xtype: "component", html: "<b>AVI - Petty Cash</b>" }],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [{ xtype: "component", html: "<b>Version 1.0.1</b>" }],
            },
          ],
        },
        {
          xtype: "tbspacer",
          flex: 1,
        },
        {
          xtype: "container",
          width: 200,
          layout: { type: "vbox", pack: "start", align: "stretch" },
          items: [
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "component", html: "<b>User Login</b>", width: 100 },
                { xtype: "component", html: "<b>:</b>", width: 10 },
                { xtype: "component", pid: "Vuserlogin", html: "<b>userlogin</b>" },
              ],
            },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                { xtype: "component", html: "<b>Department</b>", width: 100 },
                { xtype: "component", html: "<b>:</b>", width: 10 },
                { xtype: "component", pid: "Vuserdepartment", html: "<b>Department</b>" },
              ],
            },
            { xtype: "tbspacer", height: 3 },
            {
              xtype: "container",
              layout: "hbox",
              items: [
                {
                  xtype: "button",
                  text: "My Account",
                  icon: vconfig.getstyle + "icon/user.ico",
                  menu: [
                    {
                      text: "Log Out",
                      pid: "btlogout",
                      icon: vconfig.getstyle + "icon/logout.ico",
                    },
                    {
                      text: "Change Password",
                      pid: "btchange_password",
                      icon: vconfig.getstyle + "icon/bulb.ico",
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      title: "",
      region: "west",
      border: false,
      frame: true,
      layout: "accordion",
      pid: "MAIN_ACCORDION",
      width: 230,
      items: [],
    },
    {
      collapsible: false,
      region: "center",
      xtype: "tabpanel",
      pid: "mainpage_tabpanel",
      frame: false,
      boarder: false,
      activeTab: 0,
      items: [],
    },
  ],
});
