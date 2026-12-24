<?
// Root Access: look of the login page only. The form, its fields and how it signs in are Unraid's own.
$raCfg = @parse_ini_file('/boot/config/plugins/root.access/root.access.cfg') ?: [];
if (($raCfg['ENABLE'] ?? 'yes') == 'yes' && ($raCfg['LOGIN'] ?? 'yes') == 'yes' && !is_file('/boot/config/plugins/root.access/off')):
  $raFont = function($name) {$data = @file_get_contents("/usr/local/emhttp/plugins/root.access/$name.woff2"); return $data ? base64_encode($data) : '';};
  $raPace = ['slow' => 1.75, 'fast' => .55][$raCfg['SPEED'] ?? ''] ?? 1;
  // header text, with anything special escaped for use inside the style below
  $raText = trim($raCfg['TEXT'] ?? '') ?: 'ROOT ACCESS';
  $raSize = max(15, min(38, intdiv(38*12, max(1, preg_match_all('/./su', $raText)))));
  $raText = preg_replace_callback('/[^A-Za-z0-9 \x80-\xff]/', fn($m) => '\\'.dechex(ord($m[0])).' ', $raText);
  @include_once '/usr/local/emhttp/plugins/root.access/icons.php';
  $raIcon = $raCfg['ICON'] ?? 'root';
  $raMark = '';
  if ($raIcon != 'none' && function_exists('ra_icon')) {
    $raPic = $raIcon == 'custom' && ra_custom() ? @file_get_contents(ra_custom()) : '';
    $raMark = $raPic ? 'data:image/png;base64,'.base64_encode($raPic) : 'data:image/svg+xml;base64,'.base64_encode(ra_icon($raIcon));
    $raSize = min($raSize, max(14, intdiv(32*12, max(11, preg_match_all('/./su', trim($raCfg['TEXT'] ?? '') ?: 'ROOT ACCESS')))));
  }
  @include_once '/usr/local/emhttp/plugins/root.access/looks.php';
  if (function_exists('ra_look')):
  $raLook = ra_look($raCfg);
  $raCol = ra_colors($raLook);
  if (isset($raMark) && strpos($raMark, 'data:image/svg') === 0) $raMark = 'data:image/svg+xml;base64,'.base64_encode(ra_paint(ra_icon($raIcon), $raCol));
?>
<style>
<?=ra_look_css($raLook)?>
@font-face{font-family:ra-mono;src:url(data:font/woff2;base64,<?=$raFont('mono')?>) format("woff2")}
@font-face{font-family:ra-display;src:url(data:font/woff2;base64,<?=$raFont('display')?>) format("woff2")}
body{min-height:100vh;color:var(--ra-ink);font-family:ra-mono,monospace;background:linear-gradient(color-mix(in srgb,var(--ra-frame) 4%,transparent) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,color-mix(in srgb,var(--ra-frame) 4%,transparent) 1px,transparent 1px) 0 0/40px 40px,var(--ra-bg)}
#ra-rain{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.55}
#login{background:color-mix(in srgb,var(--ra-panel) 96%,transparent);border:1px solid var(--ra-frame);border-radius:0;box-shadow:0 0 44px color-mix(in srgb,var(--ra-frame) 25%,transparent)}
#login .logo{height:auto;border-radius:0;border-bottom:1px solid var(--ra-line)}
.angle:after{display:none}
#login .wordmark{padding:1.4rem 2rem}
#login .wordmark svg{display:none}
#login .wordmark::before{content:"<?=$raText?>";display:block;font:700 <?=$raSize?>px/1 ra-display,sans-serif;letter-spacing:.05em;color:var(--ra-bright);text-shadow:0 0 16px color-mix(in srgb,var(--ra-frame) 70%,transparent)}
<?if ($raMark):?>
#login .wordmark{padding-top:1rem;padding-bottom:1rem}
#login .wordmark::before{display:flex;align-items:center;min-height:68px;padding-left:84px;background:url(<?=$raMark?>) left center/68px 68px no-repeat}
<?endif;?>
h1{font-family:ra-mono,monospace;font-weight:400;font-size:1.25em;color:var(--ra-accent)}
h1::before{content:"login: "}
h2{font-weight:400;font-size:.95em;color:var(--ra-dim)}
#login .case{color:var(--ra-soft)}
#login input[type=text],#login input[type=password]{font-family:ra-mono,monospace;font-size:16px;color:var(--ra-bright);background:var(--ra-bg);border:1px solid color-mix(in srgb,var(--ra-frame) 50%,transparent)}
#login input::placeholder{color:var(--ra-dim)}
#login input[type=text]:focus,#login input[type=password]:focus{border-color:var(--ra-frame);box-shadow:0 0 14px color-mix(in srgb,var(--ra-frame) 35%,transparent)}
#login .button{font-family:ra-display,sans-serif;color:var(--ra-soft);background:none;border:1px solid var(--ra-frame)}
#login .button:hover,#login .button:focus-visible{color:#021014;background:var(--ra-frame);box-shadow:0 0 18px color-mix(in srgb,var(--ra-frame) 50%,transparent)}
#login a{color:var(--ra-link);font-weight:400;letter-spacing:1px}
#login a:hover{color:#fff}
#login .error{color:#ff8a95}
@media(max-width:500px){#login{min-height:100vh;box-sizing:border-box}#login .wordmark::before{font-size:<?=min(32,$raSize)?>px}}
</style>
<script>
window.addEventListener('load', function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'), g = c.getContext('2d'), d = [], z = 17, s = '0123456789ABCDEF<>/|:;+*=#$', ink = <?=json_encode([$raCol['rain'], $raCol['spark']])?>;
    c.id = 'ra-rain';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var fit = function () { c.width = innerWidth; c.height = innerHeight; d = []; for (var i = 0; i * z < c.width; i++) d.push(-Math.floor(Math.random() * c.height / z)); };
    fit();
    addEventListener('resize', fit);
    setInterval(function () {
      if (document.hidden) return;
      g.fillStyle = 'rgba(<?=implode(',', ra_rgb($raCol['bg']))?>,.1)';
      g.fillRect(0, 0, c.width, c.height);
      g.font = '15px ra-mono,monospace';
      for (var i = 0; i < d.length; i++) {
        g.fillStyle = Math.random() > .92 ? ink[1] : ink[0];
        g.fillText(s[Math.floor(Math.random() * s.length)], i * z, d[i] * z);
        d[i] = d[i] * z > c.height && Math.random() > .96 ? 0 : d[i] + 1;
      }
    }, 75 * <?=$raPace?>);
  } catch (e) {}
});
</script>
<?endif; endif;?>
