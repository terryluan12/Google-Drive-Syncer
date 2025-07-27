import { gapiLoad, gisInit } from "./google_drive.js";

type ScriptConfig = {
  link: string;
  onload: () => void;
};

const scripts: ScriptConfig[] = [
  {
    link: "https://accounts.google.com/gsi/client",
    onload: gisInit,
  },
  {
    link: "https://apis.google.com/js/api.js",
    onload: gapiLoad,
  },
];

function loadScript(script: ScriptConfig) {
  const el = document.createElement("script");
  document.body.append(el);
  el.onload = script.onload;
  el.src = script.link;
}

function loadAllScripts(scripts: ScriptConfig[]) {
  for (const script of scripts) {
    loadScript(script);
  }
}

loadAllScripts(scripts);
