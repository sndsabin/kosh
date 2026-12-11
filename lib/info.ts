import { browser } from "#imports";

export function getAppName() {
  return browser.runtime.getManifest().name.split(":")[0];
}

export function getAppVersion() {
  return browser.runtime.getManifest().version;
}
