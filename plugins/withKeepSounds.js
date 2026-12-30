const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("expo/config-plugins");

/**
 * Release builds drop files nothing in the Android code names. The notification sounds are only named from
 * JavaScript and the server, so they are listed here to stay in the app.
 */
module.exports = (config) =>
  withDangerousMod(config, [
    "android",
    (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, "app/src/main/res/raw");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, "keep_sounds.xml"),
        '<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools"\n    tools:keep="@raw/v_one_female,@raw/vone_ting" />\n'
      );
      return cfg;
    },
  ]);
