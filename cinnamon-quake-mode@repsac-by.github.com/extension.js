const Meta = imports.gi.Meta;
const Shell = imports.gi.Shell;
const Main = imports.ui.main;
const altTab = imports.ui.altTab;
const Workspace = imports.ui.workspace;
const ExtensionUtils = imports.misc.extensionUtils;

const Me = ExtensionUtils.getCurrentExtension();
const { QuakeModeApp, state } = Me.imports.quakemodeapp;
const { Indicator } = Me.imports.indicator;

const IndicatorName = 'Quake-mode';
const APPS_COUNT = 5;

const apps = new Map();
let indicator;

class InjectionManager {
  constructor() {
    this._restore = [];
  }

  overrideMethod(object, name, factory) {
    const original = object[name];
    const replacement = factory(original.bind(object));
    object[name] = replacement;
    this._restore.push(() => {
      object[name] = original;
    });
  }

  clear() {
    while (this._restore.length > 0) {
      const restore = this._restore.pop();
      try {
        restore();
      } catch (e) {
        logError(e);
      }
    }
  }
}

const injectionManager = new InjectionManager();

function _app_id(settings, i) {
  return settings.get_child('apps').get_string(`app-${i}`);
}

function _setTray(settings, show, toggle) {
  if (indicator) {
    indicator.destroy();
    indicator = null;
  }

  if (show) {
    indicator = new Indicator({ IndicatorName, toggle });
    Main.panel.addToStatusArea(IndicatorName, indicator.panelButton);
  }
}

function _setupOverview(settings, hide) {
  if (hide) {
    const has = (window) => [...apps.values()].some((app) => app.win === window);

    injectionManager.overrideMethod(
      Workspace.Workspace.prototype,
      '_isOverviewWindow',
      (_isOverviewWindow) =>
        function (window, ...rest) {
          const show = _isOverviewWindow.call(this, window, ...rest);
          return show && !has(window);
        },
    );

    injectionManager.overrideMethod(
      altTab.WindowSwitcherPopup.prototype,
      '_getWindowList',
      (_getWindowList) =>
        function (...args) {
          const windows = _getWindowList.call(this, ...args);
          return windows.filter((window) => !has(window));
        },
    );

    if (altTab.WindowCyclerPopup) {
      injectionManager.overrideMethod(
        altTab.WindowCyclerPopup.prototype,
        '_getWindows',
        (_getWindows) =>
          function (...args) {
            const windows = _getWindows.call(this, ...args);
            return windows.filter((window) => !has(window));
          },
      );
    }
  } else {
    injectionManager.clear();
  }
}

function _toggle(settings, i) {
  try {
    let app = apps.get(i);
    if (!app || app.state === state.DEAD) {
      app = new QuakeModeApp(_app_id(settings, i));
      apps.set(i, app);
    }

    return app.toggle();
  } catch (e) {
    Main.notify('Quake-mode', e instanceof Error ? e.message : String(e));
    return null;
  }
}

function init() {}

function enable() {
  const settings = ExtensionUtils.getSettings('com.github.repsac-by.quake-mode');

  _setTray(settings, settings.get_boolean('quake-mode-tray'), () => _toggle(settings, 1));
  settings.connect('changed::quake-mode-tray', (s) => {
    _setTray(settings, s.get_boolean('quake-mode-tray'), () => _toggle(settings, 1));
  });

  _setupOverview(settings, settings.get_boolean('quake-mode-hide-from-overview'));
  settings.connect('changed::quake-mode-hide-from-overview', (s) => {
    _setupOverview(settings, s.get_boolean('quake-mode-hide-from-overview'));
  });

  for (let i = 1; i <= APPS_COUNT; i++) {
    Main.wm.addKeybinding(
      `quake-mode-accelerator-${i}`,
      settings.get_child('accelerators'),
      Meta.KeyBindingFlags.IGNORE_AUTOREPEAT,
      Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW | Shell.ActionMode.POPUP,
      () => _toggle(settings, i),
    );
  }
}

function disable() {
  for (let i = 1; i <= APPS_COUNT; i++) {
    Main.wm.removeKeybinding(`quake-mode-accelerator-${i}`);
  }

  if (indicator) {
    indicator.destroy();
    indicator = null;
  }

  if (Main.sessionMode && Main.sessionMode.currentMode !== 'unlock-dialog') {
    apps.forEach((app) => app && app.destroy());
    apps.clear();
  }

  injectionManager.clear();
}
