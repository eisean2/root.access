<?
// Root Access icons. Every one is plain lines, circles and rectangles on a 512 grid.
// Colors come from --ra-ring and --ra-glyph, so the header can turn an icon red.
$raIcons = [
  'root' => ['Root prompt', '<path stroke-linecap="square" d="M196 156L166 330M276 156L246 330M140 212H304M132 278H296M314 344H384"/>'],
  'rack' => ['Server rack', '<path d="M150 178H362M150 256H362M150 334H362" stroke-width="54"/><path d="M172 178H196M172 256H196M172 334H196M270 178H340M270 256H340M270 334H340" stroke-width="14" style="stroke:var(--ra-bg,#02070a)"/>'],
  'chip' => ['Chip', '<path d="M180 180H332V332H180ZM214 180V130M256 180V130M298 180V130M214 332V382M256 332V382M298 332V382M180 214H130M180 256H130M180 298H130M332 214H382M332 256H382M332 298H382" stroke-width="22"/><path d="M230 256H282" stroke-width="52"/>'],
  'shield' => ['Shield', '<path d="M256 136 354 172V256C354 316 312 356 256 380 200 356 158 316 158 256V172Z"/><path d="M212 252 246 288 304 220"/>'],
  'terminal' => ['Terminal', '<path d="M152 176H360V336H152Z"/><path d="M190 220 226 256 190 292M248 292H314" stroke-width="24"/>'],
  'power' => ['Power', '<path d="M196.500 179A98 98 0 1 0 315.500 179M256 128V250"/>'],
  'drive' => ['Hard drive', '<path d="M182 146H330V366H182Z"/><circle cx="256" cy="226" r="40" stroke-width="22"/><path d="M212 318H262M286 318H300" stroke-width="22"/>'],
];
function ra_icon($name) {
  global $raIcons;
  if (!isset($raIcons[$name])) $name = 'root';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="46 46 420 420" fill="none" aria-hidden="true">'
    .'<circle cx="256" cy="256" r="196" stroke-width="18" stroke-linecap="round" stroke-dasharray="262 45.876" stroke-dashoffset="-4" style="stroke:var(--ra-ring,#1fe4ff)"/>'
    .'<g stroke-width="28" style="stroke:var(--ra-glyph,#00ff9c)">'.$raIcons[$name][1].'</g></svg>';
}
// the same icon with its colors written in, for places that can't see the page's variables
function ra_paint($svg, $colors) {
  return preg_replace_callback('/var\(--ra-(\w+),#\w+\)/', fn($m) => $colors[$m[1]] ?? '#ffffff', $svg);
}
// the uploaded picture, or false
function ra_custom() {
  $file = '/usr/local/emhttp/plugins/root.access/custom.png';
  return is_file($file) ? $file : false;
}
?>
