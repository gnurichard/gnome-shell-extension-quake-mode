# It's a GNOME Shell extension adds support quake-mode for any application

## Installation

```bash
git clone https://github.com/repsac-by/gnome-shell-extension-quake-mode.git

cd gnome-shell-extension-quake-mode

gnome-extensions pack quake-mode@repsac-by.github.com --extra-source={quakemodeapp,indicator,util}.js

gnome-extensions install quake-mode@repsac-by.github.com.shell-extension.zip
```

## Usage

Go to gnome extensions or extension manager and open the settings for quake-mode. Switch over to the accelerators tab and define a shortcut key and an application it should open. Use that key to toggle the application like a quake shell.

### Cinnamon support

A Cinnamon 6.4-compatible port lives in `cinnamon-quake-mode@repsac-by.github.com`. Install it like a typical Cinnamon extension (for example, copy the folder to `~/.local/share/cinnamon/extensions/`) and enable it through Cinnamon settings. The port shares the same GSettings schema and translations as the GNOME Shell edition.

## Know issues

Due to the implementation of some tricks of initial placement of the window in the desired location on the screen and suppression of the initial animation with replacement of its own, it may not always work correctly.

## P.S.

Developed for usage [tilix](https://github.com/gnunn1/tilix) on wayland but can manage almost any application.
