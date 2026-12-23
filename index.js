const { spawn } = require("child_process");
const path = require("path");
const log = require("./logger/log.js");

let restarting = false;

function startProject() {
  if (restarting) return;
  restarting = true;

  const child = spawn(process.execPath, ["Goat.js"], {
    cwd: __dirname,
    stdio: "inherit"
  });

  child.on("error", (err) => {
    log.error("SHISHIR BOT Error: " + err.message);
    restarting = false;
  });

  child.on("close", (code) => {
    restarting = false;

    if (code === 2) {
      log.info("SHISHIR BOT Restarting...");
      setTimeout(startProject, 2000);
    } else {
      log.info("SHISHIR BOT Stopped. Exit Code: " + code);
    }
  });
}

startProject();
