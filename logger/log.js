
"use strict";

const moment = require("moment-timezone");
const { colors } = require("../func/colors.js");

const TZ = process.env.TZ ||
  global?.GoatBot?.config?.timeZone ||
  "Asia/Dhaka";

const TIME_FMT = "HH:mm:ss";

const PALETTE = {
  info: {
    icon: "ℹ",
    color: "#38bdf8",
    label: "INFO"
  },
  success: {
    icon: "✔",
    color: "#22c55e",
    label: "SUCCESS"
  },
  warn: {
    icon: "▲",
    color: "#f59e0b",
    label: "WARNING"
  },
  error: {
    icon: "✖",
    color: "#ef4444",
    label: "ERROR"
  },
  master: {
    icon: "★",
    color: "#eb6734",
    label: "MASTER"
  },
  dev: {
    icon: "❯",
    color: "#a78bfa",
    label: "DEVELOPER"
  }
};

const SEP = colors.gray("│");

function timestamp() {
  return colors.gray(
    `[${moment().tz(TZ).format(TIME_FMT)}]`
  );
}

function tag(prefix, hex) {
  const upper = String(prefix || "")
    .toUpperCase()
    .padEnd(10, " ")
    .slice(0, 14);

  return colors.bold(colors.hex(hex, upper));
}

function format(level, prefix, message) {
  const meta = PALETTE[level];

  const icon = colors.hex(meta.color, meta.icon);
  const label = colors.bold(
    colors.hex(meta.color, meta.label)
  );

  return `${timestamp()} ${icon} ${label} ${SEP} ${tag(prefix, meta.color)} ${SEP} ${message}`;
}

function emit(level, prefix, message) {
  const line = format(
    level,
    prefix,
    message instanceof Error
      ? message.stack || message.message
      : String(message)
  );

  console.log(line);

  if (typeof global.dashboardLogStream === "function") {
    try {
      global.dashboardLogStream(
        `[${level.toUpperCase()}] ${prefix}: ${message}`
      );
    } catch (_) {}
  }
}

function build(level, defaultPrefix) {
  return function (prefix, message, ...rest) {
    if (message === undefined) {
      message = prefix;
      prefix = defaultPrefix;
    }

    emit(level, prefix, message);

    for (const extra of rest) {
      let output = extra;

      if (extra instanceof Error) {
        output = extra.stack || extra.message;
      } else if (
        extra &&
        typeof extra === "object"
      ) {
        try {
          output = JSON.stringify(extra, null, 2);
        } catch (_) {
          output = String(extra);
        }
      }

      emit(level, prefix, output);
    }
  };
}

const logError = build("error", "ERROR");

module.exports = {
  err: logError,
  error: logError,
  warn: build("warn", "WARN"),
  info: build("info", "INFO"),
  success: build("success", "SUCCESS"),
  master: build("master", "MASTER"),

  dev(...args) {
    try {
      const stack = new Error().stack || "";
      const at = stack.split("\n")[1] || "";
      const position = at.trim();

      const meta = PALETTE.dev;

      console.log(
        `${timestamp()} ${colors.hex(meta.color, meta.icon)} ${colors.bold(colors.hex(meta.color, meta.label))} ${SEP} ${colors.cyan(position)} ${colors.gray("→")}`,
        ...args
      );
    } catch (error) {
      console.log("[SHISHIR DEV]", ...args);
    }
  }
};
