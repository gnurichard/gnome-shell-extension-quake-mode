const { Clutter, St } = imports.gi;
const PanelMenu = imports.ui.panelMenu;
const PopupMenu = imports.ui.popupMenu;
const ExtensionUtils = imports.misc.extensionUtils;
const Gettext = imports.gettext;

const Me = ExtensionUtils.getCurrentExtension();
const { getMonitors } = Me.imports.util;

const domain = Me.metadata['gettext-domain'] || Me.metadata.uuid;
const _ = (text) => Gettext.dgettext(domain, text);

var Indicator = class {
  constructor({ IndicatorName, toggle }) {
    this.settings = ExtensionUtils.getSettings('com.github.repsac-by.quake-mode');
    this.toggle = toggle;

    this.panelButton = new PanelMenu.Button(0, IndicatorName);
    const icon = new St.Icon({
      icon_name: 'utilities-terminal-symbolic',
      style_class: 'system-status-icon',
    });
    this.panelButton.add_child(icon);

    this.panelButton.menu.addMenuItem(this.getSettingsItem());

    this.panelButton.connect('button-press-event', this.onClick.bind(this));
    this.panelButton.connect('touch-event', this.onClick.bind(this));
  }

  destroy() {
    this.panelButton.destroy();
  }

  getSettingsItem() {
    const settingsItem = new PopupMenu.PopupMenuItem(_('Settings'));
    settingsItem.connect('activate', () => {
      ExtensionUtils.openPrefs();
    });

    return settingsItem;
  }

  onClick(_obj, evt) {
    if (evt.get_button && evt.get_button() === Clutter.BUTTON_PRIMARY) {
      this.panelButton.menu.close();
      this.toggle();
      return;
    }

    this.showMonitorMenu();
  }

  showMonitorMenu() {
    const menu = this.panelButton.menu;
    menu.removeAll();

    const monitors = getMonitors();

    for (const [idx, monitor] of monitors.entries()) {
      const menuItem = new PopupMenu.PopupMenuItem(
        `#${idx}: ${monitor.manufacturer || ''} ${monitor.model || ''}`,
      );

      if (idx === this.settings.get_int('quake-mode-monitor')) {
        menuItem.setOrnament(PopupMenu.Ornament.CHECK);
      } else {
        menuItem.setOrnament(PopupMenu.Ornament.NONE);
      }
      menuItem.connect('activate', () => {
        this.settings.set_int('quake-mode-monitor', idx);
      });
      menu.addMenuItem(menuItem);
    }
    if (monitors.length > 0) {
      menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    }
    this.panelButton.menu.addMenuItem(this.getSettingsItem());
  }
};
