Ext.define("TDK.Vloginpage", {
  extend: "Ext.form.Panel",
  alias: "widget.Vloginpage",
  reference: "Vloginpage",
  layout: {
    type: "card",
    pack: "start",
    align: "stretch",
  },
  border: false,
  bodyPadding: 5,
  items: [
    {
      items: false,
      border: false,
      layout: "center",
      items: [
        {
          title: "Login Application",
          frame: true,
          width: 400,
          height: 320,
          bodyPadding: 10,
          bodyStyle: "background:#FFFFFF;background-color:#FFFFFF",
          layout: { type: "vbox", pack: "start", align: "stretch" },
          items: [
            {
              xtype: "container",
              layout: { type: "vbox", pack: "start", align: "stretch" },
              items: [
                {
                  xtype: "image",
                  src: vconfig.basepath + "style/logo/avi.jpg",
                  height: 150 * 0.9,
                  width: 450 * 0.5,
                },
              ],
            },
            { xtype: "tbspacer", height: 30 },
            { xtype: "textfield", name: "UserLogin", fieldLabel: "User Login", allowBlank: false, labelAlign: "left", emptyText: "user Login" },
            { xtype: "textfield", name: "UserPassword", fieldLabel: "Password", allowBlank: false, labelAlign: "left", emptyText: "password", inputType: "password" },
          ],

          buttons: [{ text: "Login", pid: "btlogin" }],
        },
      ],
    },
    { xtype: "tbspacer", width: "2%" },
  ],
});
