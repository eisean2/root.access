<img src="images/icon.png" width="96" alt="Root Access icon">

# Root Access

A black, cyan and green terminal look for the Unraid web page, with code rain in the header and a prompt that works.

*Unraid® is a registered trademark of Lime Technology, Inc. This plugin is not affiliated with, endorsed by, or sponsored by Lime Technology, Inc.*

![Dashboard](images/dash.png)

## Install

In Unraid, go to **Plugins > Install Plugin**, paste this and press **Install**, then refresh the page:

```
https://raw.githubusercontent.com/eisean2/root.access/main/root.access.plg
```

Needs Unraid 7.3 or newer. No reboot. Works with the black, white, gray and azure themes; the plugin sets the colors for all four, so the look is always dark.

## What you get

**The look.** Every page, the login page, pop-up menus, graphs and the notifications panel. App and folder icons turn cyan and go back to full color when you point at them. Green still means healthy, orange means a warning and red means stopped or failed.

**A working prompt.** Click the line in the header, or press the `` ` `` key.

![Prompt](images/prompt.png)

| Type | What happens |
|---|---|
| `radarr` | Opens that container's web page |
| `logs radarr`, `sh radarr` | Opens its logs or console |
| `main`, `cd docker` | Goes to a page |
| `ls`, `ls Movies`, `cd Movies` | Looks in a share, or opens it in the file browser |
| `ps`, `stopped`, `updates` | Container counts and lists |
| `df`, `free`, `top`, `uptime`, `tail` | Drive space, memory, busiest containers, uptime, system log |
| `neofetch` | The server at a glance |
| `terminal` | Opens the real terminal |
| `help` | Lists everything |

The prompt only looks and opens things. Nothing you type in it is run as a command, and `ls` can't see outside `/mnt`.

**Alerts you notice.** The header turns red and says why when an autostart container goes down, Unraid raises an alert, or the Dashboard finds a new drive problem.

![Alert](images/red.png)

**Dashboard extras.** A *needs attention* line, a `docker ps` style container list with filters, and section titles written as commands. Point at a title to see its plain name.

**Screensaver, startup sequence and login page.**

| Screensaver | Login |
|---|---|
| ![Screensaver](images/saver.png) | ![Login](images/login.png) |

**Phones.** On narrow screens the prompt and alert messages move to a slim bar under the header.

<img src="images/phone.png" width="260" alt="On a phone">

## Settings

**Settings > User Preferences > Root Access.** Header text and icon, Unraid logo colors, rain color, amount and speed, what turns the header red and for how long, and an off switch for each extra.

![Settings](images/settings.png)

## What it changes on your server

- Its own files go in `/usr/local/emhttp/plugins/root.access`. Settings and your uploaded picture are in `/boot/config/plugins/root.access`.
- It adds **one line** to Unraid's login page (`.login.php`) to load the login look. That copy is in memory, so the line is added again at each boot. The install checks the page still passes a syntax check and puts the original back if not. The sign-in form itself is not touched.
- It doesn't change containers, shares, drives or any other Unraid file.

## Turn it off or remove it

- **Off, if something looks wrong:** run `touch /boot/config/plugins/root.access/off` in the terminal and refresh. Delete that file to turn it back on.
- **Remove:** Plugins, then Remove. This also takes out the login line, your settings and your uploaded picture.

## Help

Open an [issue](https://github.com/eisean2/root.access/issues) with your Unraid version, your browser and a screenshot.

## Building it

The source is in `src/`. `python3 build.py <version>` packs it into `root.access.plg`.

## License

[MIT](LICENSE). The two fonts packed in the plugin are under the SIL Open Font License; see `src/OFL-mono.txt` and `src/OFL-display.txt`.
