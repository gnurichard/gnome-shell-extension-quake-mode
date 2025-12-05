const Gdk = imports.gi.Gdk;

class Signal {
  constructor(target, name, cb) {
    this.name = name;
    this.target = target;
    this.id = target.connect(name, (...args) => cb(this, ...args));
  }

  off() {
    this.target.disconnect(this.id);
  }
}

function on(target, signal_name, cb) {
  return new Signal(target, signal_name, cb);
}

function once(target, signal_name, cb) {
  let disconnected = false;
  return new Signal(target, signal_name, (signal, ...args) => {
    if (disconnected) return;
    disconnected = true;
    signal.off();
    cb(...args);
  });
}

function getMonitors() {
  const monitors = [];
  const display = Gdk.Display.get_default();
  if (display && typeof display.get_monitors === "function") {
    const available = display.get_monitors();
    for (let idx = 0; idx < available.get_n_items(); idx++) {
      monitors.push(available.get_item(idx));
    }
  } else if (display && typeof display.get_monitor === "function") {
    const nMonitors = display.get_n_monitors();
    for (let idx = 0; idx < nMonitors; idx++) {
      const monitor = display.get_monitor(idx);
      monitors.push(monitor);
    }
  }
  return monitors;
}
