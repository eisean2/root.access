<img src="images/icon.png" width="96" alt="Root Access icon">

# Root Access

A dark terminal look for the Unraid web page, with nine color sets, code rain in the header and a prompt that works.

*Unraid® is a registered trademark of Lime Technology, Inc. This plugin is not affiliated with, endorsed by, or sponsored by Lime Technology, Inc.*

![Dashboard](images/dash.png)

## Install

In Unraid, go to **Plugins > Install Plugin**, paste this and press **Install**, then refresh the page:

```
https://raw.githubusercontent.com/eisean2/root.access/main/root.access.plg
```

Needs Unraid 7.3 or newer. No reboot. Works with the black, white, gray and azure themes; the plugin sets the colors for all four, so the page is always dark.

## What you get

**The look.** Every page, the login page, pop-up menus, graphs and the notifications panel. App and folder icons are tinted to match and go back to full color when you point at them. Green still means healthy, orange means a warning and red means stopped or failed.

**Nine color sets.** Default, Phosphor, War Room, Neon Rain, Deep Space, Acid, Vault, Glass and Charcoal. Your pick changes everything at once: pages, login page, rain, graphs, icons and notifications. The font and layout stay the same, and so do the green, orange and red that show what's healthy, needs a look or has stopped.

![The nine color sets](images/looks.jpg)

**A working prompt.** Click the line in the header, or press the `` ` `` key.

> **The prompt can't change or delete anything.** It only shows information and opens pages. Typing `rm`, `mv`, `kill` or `reboot` does nothing, because nothing you type in it is ever run as a command.
>
> **Two exceptions open a real shell:** `terminal` opens Unraid's own terminal, and `sh <container>` opens that container's console. They open in a separate window, and what you type *there* is real.

![Prompt](images/prompt.png)

| Type | What happens |
|---|---|
| `radarr` | Opens that container's web page |
| `logs radarr` | Opens its logs |
| `sh radarr` | Opens its console (**a real shell**) |
| `main`, `cd docker` | Goes to a page |
| `ls`, `ls Movies`, `cd Movies` | Looks in a share, or opens it in the file browser |
| `ps`, `stopped`, `updates` | Container counts and lists |
| `df`, `free`, `top`, `uptime`, `tail` | Drive space, memory, busiest containers, uptime, system log |
| `neofetch` | The server at a glance |
| `terminal` | Opens Unraid's terminal (**a real shell**) |
| `help` | Lists everything |

`ls` can't see outside `/mnt`. `df` doesn't wake sleeping drives, but `ls` might.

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

**Settings > User Preferences > Root Access.** Color set, header text and icon, Unraid logo colors, amount and speed of rain, what turns the header red and for how long, and an off switch for each extra.

![Settings](images/settings.png)

## What it changes on your server

- Its own files go in `/usr/local/emhttp/plugins/root.access`. Settings and your uploaded picture are in `/boot/config/plugins/root.access`.
- It adds **one line** to Unraid's login page (`.login.php`) to load the login look. That copy is in memory, so the line is added again at each boot. The install checks the page still passes a syntax check and puts the original back if not. The sign-in form itself is not touched.
- It doesn't change containers, shares, drives or any other Unraid file.

## Turn it off or remove it

- **Off, if something looks wrong:** run `touch /boot/config/plugins/root.access/off` in the terminal and refresh. Delete that file to turn it back on.
- **Remove:** Plugins, then Remove. This also takes out the login line, your settings and your uploaded picture.

## Troubleshooting

**A page looks wrong, or I can't read something**
Run `touch /boot/config/plugins/root.access/off` in the terminal and refresh. If the problem is still there, it isn't this plugin. To turn the theme back on, run `rm /boot/config/plugins/root.access/off` and refresh.

**I can't get to the web page or sign in**
The plugin doesn't touch how you sign in, but you can rule it out without the web page. Use SSH or a keyboard and monitor to run the `touch` command above. Or open the boot drive on another computer and make an empty file named `off` in `config/plugins/root.access`.

**It looks odd right after an update**
Do a full refresh: Ctrl+F5 on Windows, Cmd+Shift+R on a Mac.

**The update doesn't show up**
Press **Check For Updates** on the Plugins page. GitHub can take about five minutes to serve a new version.

**The login page looks normal**
Check that **Login page** is set to **Root Access look** in the settings. If it is, install the plugin again. If Unraid's login page has changed in a way the plugin doesn't recognize, it leaves the page alone on purpose.

**The header didn't turn red**
- An Unraid page has to be open in your browser. It checks containers every 2 minutes and notifications every 30 seconds.
- Only containers set to **autostart** count.
- For Unraid's own notifications, **Browser** has to be ticked in **Settings > Notifications**. Warnings only count if you pick **Alerts and warnings** in the plugin's settings.
- New drive problems are only noticed while the Dashboard is open, and need the **Needs attention panel** turned on.

**The `` ` `` key doesn't open the prompt**
It's ignored while you're typing in a box. Click the line in the header instead. If there is no line, turn on **Show the header text** and **Working prompt in the header**.

**`top` is slow or says Docker didn't answer**
It asks Docker to measure every running container, which takes a few seconds, or longer with a lot of them. If it says Docker didn't answer, check that Docker is running and try again.

**The screensaver doesn't start**
It waits while you're typing, while a dialog or update window is open, and while the tab is in the background.

**No code rain or startup sequence**
Your device is probably set to reduce motion. The plugin follows that setting.

**My icons are hard to recognize**
Point at one to see it in full color, or set **App and folder icons** to **Full color**.

**My folder icons are only tinted, not dark cards**
The dark cards are for [hernandito's folder icons](https://github.com/hernandito/unRAID-Docker-Folder-Animated-Icons---Alternate-Colors), which the plugin spots by their web address or original file name. Renamed copies get the plain tint.

**I use another theme plugin**
Running two at once hasn't been tested. Turn the other one off first.

## Help

Still stuck? Open an [issue](https://github.com/eisean2/root.access/issues) with your Unraid version, your browser and a screenshot.

## Building it

The source is in `src/`. `python3 build.py <version>` packs it into `root.access.plg`.

### Adding a color set

Add one line to `$raLooks` in `src/looks.php`: a name, then the frame, accent and background colors. Every other shade is worked out from those three.

## License

[MIT](LICENSE). The two fonts packed in the plugin are under the SIL Open Font License; see `src/OFL-mono.txt` and `src/OFL-display.txt`.
