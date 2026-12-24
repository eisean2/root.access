<?
// Root Access color sets. Every color the theme uses comes from here: pages, rain, graphs, login page, icons, notifications.
// A look is three colors: frame (lines, links), accent (prompt, rain, icon) and background. The rest is worked out from those.
// Green, orange and red for healthy, warning and stopped are the same in every look, so they are not here.
$raLooks = [
  'default'  => ['Default',    '#37e6ff', '#7dffb0', '#02070a'],
  'phosphor' => ['Phosphor',   '#2be36b', '#b4ff5a', '#020602'],
  'warroom'  => ['War Room',   '#4aa8ff', '#ff6274', '#030a20'],
  'neonrain' => ['Neon Rain',  '#ff4fb0', '#45c8ff', '#060a24'],
  'deep'     => ['Deep Space', '#f2c230', '#5dff8f', '#080704'],
  'acid'     => ['Acid',       '#c6ff1a', '#b56bff', '#08060c'],
  'vault'    => ['Vault',      '#5b8cff', '#ffd34d', '#0b0e14'],
  'glass'    => ['Glass',      '#a9ecff', '#ff5f86', '#0a0a0d'],
  'charcoal' => ['Charcoal',   '#3cc3d6', '#ff6464', '#18191c'],
];
// the default look, exact; the names are the ones theme.css uses as --ra-name
$raBase = ['pit' => '#010405', 'bg' => '#02070a', 'deep' => '#031116', 'panel' => '#041318', 'row' => '#051a21', 'raised' => '#06202a', 'track' => '#0a2830', 'track2' => '#0d2f39', 'faint' => '#0f343e', 'pick' => '#0d3a47', 'fill1' => '#0f4452', 'line' => '#1f6475', 'fill2' => '#1a6f82', 'switch' => '#0f7f92', 'mid' => '#1a8a9f', 'fill3' => '#2a8296', 'strong' => '#1fb4cf', 'gray1' => '#5f8188', 'off' => '#6f9da4', 'gray2' => '#7fa9af', 'ring' => '#1fe4ff', 'frame' => '#37e6ff', 'dim' => '#8fb9bf', 'link' => '#6fe9f9', 'soft' => '#9beef7', 'pale' => '#a9f1fc', 'head' => '#c9f6fb', 'ink' => '#d3f3f5', 'pale2' => '#d3f9ff', 'bright' => '#eaffff', 'accent' => '#7dffb0', 'glow' => '#3dff8b', 'glyph' => '#00ff9c', 'rain' => '#22c96a', 'spark' => '#d8ffe8'];

function ra_rgb($hex) {return array_map('hexdec', str_split(substr($hex, 1), 2));}
function ra_mix($a, $b, $t) {
  [$a, $b] = [ra_rgb($a), ra_rgb($b)];
  return vsprintf('#%02x%02x%02x', array_map(fn($x, $y) => (int)round($x + ($y-$x)*$t), $a, $b));
}
function ra_hsl($hex) {
  [$r, $g, $b] = array_map(fn($v) => $v/255, ra_rgb($hex));
  $max = max($r, $g, $b); $min = min($r, $g, $b); $d = $max-$min; $l = ($max+$min)/2; $h = 0;
  if ($d) $h = 60*($max == $r ? fmod(($g-$b)/$d+6, 6) : ($max == $g ? ($b-$r)/$d+2 : ($r-$g)/$d+4));
  return round($h).' '.round($d ? 100*$d/(1-abs(2*$l-1)) : 0).'% '.round($l*100).'%';
}
// which look is on; people who had cyan rain before looks existed keep it
function ra_look($cfg) {
  global $raLooks;
  $look = $cfg['LOOK'] ?? 'default';
  if ($look == 'default' && ($cfg['COLOR'] ?? '') == 'cyan') return 'ice';
  return isset($raLooks[$look]) || $look == 'ice' ? $look : 'default';
}
function ra_colors($look) {
  global $raLooks, $raBase;
  if ($look == 'ice') return array_merge($raBase, ['accent' => '#6fe9f9', 'glow' => '#37e6ff', 'rain' => '#1fa9c0', 'spark' => '#eaffff']);
  if ($look == 'default' || !isset($raLooks[$look])) return $raBase;
  [, $f, $a, $b] = $raLooks[$look];
  $w = '#ffffff'; $c = [];
  // how much frame color goes into each dark shade
  foreach (['bg' => 0, 'deep' => .03, 'panel' => .045, 'row' => .065, 'raised' => .09, 'track' => .12, 'track2' => .15, 'faint' => .16, 'pick' => .2, 'fill1' => .24, 'line' => .42, 'fill2' => .45, 'switch' => .48, 'mid' => .58, 'fill3' => .55, 'strong' => .75] as $k => $t) $c[$k] = ra_mix($b, $f, $t);
  foreach (['link' => .22, 'soft' => .45, 'pale' => .55, 'head' => .7, 'ink' => .78, 'pale2' => .75, 'bright' => .92] as $k => $t) $c[$k] = ra_mix($f, $w, $t);
  $gray = ra_mix($f, $w, .5);
  foreach (['dim' => .26, 'gray2' => .34, 'off' => .38, 'gray1' => .5] as $k => $t) $c[$k] = ra_mix($gray, $b, $t);
  return $c + ['pit' => ra_mix($b, '#000000', .45), 'ring' => $f, 'frame' => $f, 'accent' => ra_mix($a, $w, .12), 'glow' => $a, 'glyph' => $a, 'rain' => ra_mix($a, $b, .22), 'spark' => ra_mix($a, $w, .8)];
}
// the same colors as CSS variables; the newer Unraid panels want some of them as hue, saturation, lightness
function ra_look_css($look) {
  $out = '';
  foreach (ra_colors($look) as $k => $v) $out .= "--ra-$k:$v;";
  foreach (['frame', 'bg', 'ink', 'panel', 'dim', 'raised', 'track', 'pick', 'line'] as $k) $out .= "--ra-h-$k:".ra_hsl(ra_colors($look)[$k]).';';
  return "html:root{{$out}}";
}
// looks whose prompt and rain are already red need a louder alert
function ra_loud($look) {return in_array($look, ['warroom', 'glass', 'charcoal']);}
?>
