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
  $raCyan = ($raCfg['COLOR'] ?? 'green') == 'cyan';
?>
<style>
@font-face{font-family:ra-mono;src:url(data:font/woff2;base64,<?=$raFont('mono')?>) format("woff2")}
@font-face{font-family:ra-display;src:url(data:font/woff2;base64,<?=$raFont('display')?>) format("woff2")}
body{min-height:100vh;color:#d3f3f5;font-family:ra-mono,monospace;background:linear-gradient(#37e6ff0b 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,#37e6ff0b 1px,transparent 1px) 0 0/40px 40px,#02070a}
#ra-rain{position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.55}
#login{background:#041318f5;border:1px solid #37e6ff;border-radius:0;box-shadow:0 0 44px #37e6ff40}
#login .logo{height:auto;border-radius:0;border-bottom:1px solid #1f6475}
.angle:after{display:none}
#login .wordmark{padding:1.4rem 2rem}
#login .wordmark svg{display:none}
#login .wordmark::before{content:"<?=$raText?>";display:block;font:700 <?=$raSize?>px/1 ra-display,sans-serif;letter-spacing:.05em;color:#eaffff;text-shadow:0 0 16px #37e6ffb3}
<?if ($raMark):?>
#login .wordmark{padding-top:1rem;padding-bottom:1rem}
#login .wordmark::before{display:flex;align-items:center;min-height:68px;padding-left:84px;background:url(<?=$raMark?>) left center/68px 68px no-repeat}
<?endif;?>
h1{font-family:ra-mono,monospace;font-weight:400;font-size:1.25em;color:<?=$raCyan ? '#6fe9f9' : '#7dffb0'?>}
h1::before{content:"login: "}
h2{font-weight:400;font-size:.95em;color:#8fb9bf}
#login .case{color:#9beef7}
#login input[type=text],#login input[type=password]{font-family:ra-mono,monospace;font-size:16px;color:#eaffff;background:#02070a;border:1px solid #37e6ff80}
#login input::placeholder{color:#8fb9bf}
#login input[type=text]:focus,#login input[type=password]:focus{border-color:#37e6ff;box-shadow:0 0 14px #37e6ff59}
#login .button{font-family:ra-display,sans-serif;color:#9beef7;background:none;border:1px solid #37e6ff}
#login .button:hover,#login .button:focus-visible{color:#021014;background:#37e6ff;box-shadow:0 0 18px #37e6ff80}
#login a{color:#6fe9f9;font-weight:400;letter-spacing:1px}
#login a:hover{color:#fff}
#login .error{color:#ff8a95}
@media(max-width:500px){#login{min-height:100vh;box-sizing:border-box}#login .wordmark::before{font-size:<?=min(32,$raSize)?>px}}
</style>
<script>
window.addEventListener('load', function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'), g = c.getContext('2d'), d = [], z = 17, s = '0123456789ABCDEF<>/|:;+*=#$', ink = <?=$raCyan ? "['#1fa9c0','#eaffff']" : "['#22c96a','#d8ffe8']"?>;
    c.id = 'ra-rain';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var fit = function () { c.width = innerWidth; c.height = innerHeight; d = []; for (var i = 0; i * z < c.width; i++) d.push(-Math.floor(Math.random() * c.height / z)); };
    fit();
    addEventListener('resize', fit);
    setInterval(function () {
      if (document.hidden) return;
      g.fillStyle = 'rgba(2,7,10,.1)';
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
<?endif;?>
