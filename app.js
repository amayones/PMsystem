Ext.onReady(function () {
  Ext.Loader.setConfig({ enabled: true });
  Ext.Loader.setPath("COMP", "js/component");
  Ext.Loader.setPath("POPUP", "APP/ACLASS");
  Ext.Loader.setPath("APP_PATH", "APP");
  Ext.Loader.setPath("Ext.ux", "js/ux");

  var currentDomain = window.location.protocol + "//" + window.location.host;
  Ext.define("vconfig", {
    singleton: true,
    LOG: {},
    verify: {},
    setting: {},
    getstyle: Ext.getWin().dom.location.href + "style/",
    basepath: Ext.getWin().dom.location.href,

    base_url: currentDomain,
    lampiran: Ext.getWin().dom.location.href + "document/pdf_files/",
    service_main: currentDomain + "/PMsystem/apservice/",
    service_url: currentDomain + "/PMsystem/apservice/auth",
    service_api: currentDomain + "/PMsystem/apservice/",
  });

  Ext.application({
    name: "TDK",
    appFolder: "APP",
    autoCreateViewport: "TDK.mainpage",
    requires: ["vconfig"],
    launch: function () {
      // Auto-refresh token before expired
      setInterval(function() {
        try {
          var token = localStorage.getItem("TDK_JWT");
          if (!token) return;
          
          // Decode JWT payload (base64)
          var payload = JSON.parse(atob(token.split('.')[1]));
          var exp = payload.exp * 1000; // convert to milliseconds
          var now = Date.now();
          var timeLeft = exp - now;
          
          // If token will expire in 5 minutes, refresh it
          if (timeLeft < 5 * 60 * 1000 && timeLeft > 0) {
            COMP.run.refreshToken();
          }
        } catch (e) {
          console.log("Token refresh check error:", e);
        }
      }, 60000); // Check every 1 minute
      
      Ext.Ajax.on("requestexception", function (conn, response, options, eOpts) {
        if (response.status === 401) {
          // Try to refresh token first
          COMP.run.refreshToken().then(function(refreshed) {
            if (refreshed) {
              // Retry original request with new token
              Ext.Ajax.request({
                url: options.url,
                method: options.method,
                headers: { Authorization: "Bearer " + localStorage.getItem("TDK_JWT") },
                params: options.params,
                jsonData: options.jsonData,
                success: options.success,
                failure: options.failure,
              });
            } else {
              // Refresh failed, redirect to login
              Ext.Msg.alert("Session Expired", "Your session has expired. Please login again.", function () {
                localStorage.clear();
                window.location.href = "/PMsystem";
              });
            }
          }).catch(function() {
            Ext.Msg.alert("Session Expired", "Your session has expired. Please login again.", function () {
              localStorage.clear();
              window.location.href = "/PMsystem";
            });
          });
        }
      });
    },
  });
});
