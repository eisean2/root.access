import base64,sys
S='src/'; P='/usr/local/emhttp/plugins/root.access'
V=sys.argv[1] if len(sys.argv)>1 else '2026.12.23'
def b64(n):
    e=base64.b64encode(open(S+n,'rb').read()).decode(); return '\n'.join(e[i:i+120] for i in range(0,len(e),120))
o=f'''<?xml version='1.0' standalone='yes'?>
<PLUGIN name="root.access" author="eisean2" version="{V}" pluginURL="https://raw.githubusercontent.com/eisean2/root.access/main/root.access.plg" support="https://github.com/eisean2/root.access/issues" launch="Settings/RootAccessSettings" icon="root.access.png" min="7.3.0">

<CHANGES>
###{V}
- Search suggestions on the Apps page match the theme
- Unraid's message banners sit at the bottom of the window instead of covering the header text
- Nine color looks to pick from, used everywhere: pages, login, rain, graphs, icons and notifications
- The Unraid logo keeps its own colors; a new setting matches it to the theme
- Phones and narrow windows get the prompt and alert messages in a slim bar under the header
- Works with Unraid's white, gray and azure themes too
- Section titles are commands on Main, Shares, Docker, VMs, Plugins and Tools too
- File type box in the file browser matches the theme
- Unraid can check for new versions
- App and folder icons match the theme, with full color when you point at them
- The prompt knows ls, cd, df, free, top, uptime, tail, neofetch and history
- Search box, notifications panel and every pop-up menu match the theme
- Icon next to the header text and on the login page, with a picker and upload
- New settings: header text, rain speed, screensaver content, what turns it red and for how long
- Settings page is grouped
- Usage bars show their colors again
- Screensaver, startup sequence, red alert when something breaks, login page look, hidden extras
- The header prompt works: click it, or press the ` key
- Needs attention is one slim line
- System Stats graphs match the theme
- Pop-up menus are readable
- GPU panel title matches the rest
- New needs attention panel on the Dashboard
- Containers with updates are orange and counted again
- Dashboard titles are commands, with the plain name on hover
- Containers on the Dashboard show as a docker ps list with filters
- Dashboard bars look the same as the bars on Main
- Dashboard graphs, percentages and folder icons match the theme
- Update Available is a dark button with an orange outline
- New setting: rain and prompt color, green or cyan
- Unraid Connect icon matches the theme
- Uptime and license stay on one line
- Dark app icons get a thin light edge
- Mixed autostart shows in orange
- Header text is easier to read over the code rain

###2026.12.23
- First version
</CHANGES>

<!-- clear out any older copy, keep the settings folder -->
<FILE Run="/bin/bash">
<INLINE>
rm -rf {P}
mkdir -p {P}/images {P}/icons /boot/config/plugins/root.access
</INLINE>
</FILE>
'''
for n in ['RootAccess.page','RootAccessSettings.page','icons.php','looks.php','upload.php','cmd.php','default.cfg','README.md','theme.css','theme.js','fx.js','prompt.js','login.inc','OFL-mono.txt','OFL-display.txt']:
    t=open(S+n).read(); assert ']]>' not in t
    o+=f'\n<FILE Name="{P}/{n}">\n<INLINE><![CDATA[\n{t.strip()}\n]]></INLINE>\n</FILE>\n'
o+=f'\n<FILE Name="{P}/images/root.access.png" Type="base64">\n<INLINE>\n{b64("root.access.png")}\n</INLINE>\n</FILE>\n'
for n in ['mono.woff2','display.woff2']:
    o+=f'\n<FILE Name="{P}/{n}" Type="base64">\n<INLINE>\n{b64(n)}\n</INLINE>\n</FILE>\n'
o+=f'''
<FILE Run="/bin/bash">
<INLINE>
cp {P}/images/root.access.png {P}/icons/
[ -f /boot/config/plugins/root.access/icon.png ] &amp;&amp; cp /boot/config/plugins/root.access/icon.png {P}/custom.png
find {P} -type f -exec chmod 0644 {{}} +
# login page: one line that loads our look. Undone if the page would not pass a syntax check.
L=/usr/local/emhttp/plugins/dynamix/include/.login.php
if [ -f "$L" ]; then
  sed -i '/root[.]access[/]login[.]inc/d' "$L"
  if [ "$(grep -c '^&lt;/head>$' "$L")" = 1 ] &amp;&amp; php -l {P}/login.inc &gt;/dev/null 2&gt;&amp;1; then
    cp -p "$L" /tmp/ra-login.bak
    sed -i '/^&lt;\\/head>$/i &lt;?php @include "{P}/login.inc"; ?&gt;' "$L"
    php -l "$L" &gt;/dev/null 2&gt;&amp;1 || cp -p /tmp/ra-login.bak "$L"
    rm -f /tmp/ra-login.bak
  fi
fi
echo ""
echo "Root Access is installed. Refresh the page to see it."
echo "Settings: Settings, User Preferences, Root Access"
echo ""
</INLINE>
</FILE>

<FILE Run="/bin/bash" Method="remove">
<INLINE>
sed -i '/root[.]access[/]login[.]inc/d' /usr/local/emhttp/plugins/dynamix/include/.login.php
rm -rf {P} /boot/config/plugins/root.access
echo ""
echo "Root Access is removed. Refresh the page to go back to the normal look."
echo ""
</INLINE>
</FILE>

</PLUGIN>
'''
open('root.access.plg','w').write(o)
