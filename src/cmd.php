<?
// Answers for the header prompt: ls, df, free, top, uptime, tail and neofetch.
// It only reads. Nothing typed in the prompt is ever run as a command; the one program it starts (docker stats) is fixed text.
// Unraid checks the sign-in and the csrf token before this runs.
header('Content-Type: application/json');
$say = function ($data) {die(json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE|JSON_UNESCAPED_SLASHES));};
if ($_SERVER['REQUEST_METHOD'] != 'POST') {http_response_code(405); $say(['error' => 'POST only']);}
$state = '/var/local/emhttp';
$mem = function () {
  preg_match_all('/^(\w+):\s+(\d+)/m', @file_get_contents('/proc/meminfo') ?: '', $m);
  $m = array_combine($m[1], $m[2]);
  $total = ($m['MemTotal'] ?? 0)*1024; $free = ($m['MemAvailable'] ?? 0)*1024;
  return ['total' => $total, 'used' => $total-$free, 'free' => $free];
};
$up = function () {
  $s = (int)strtok(@file_get_contents('/proc/uptime') ?: '0', ' ');
  return intdiv($s,86400).' days, '.intdiv($s%86400,3600).' hours, '.intdiv($s%3600,60).' minutes';
};
switch ($_POST['cmd'] ?? '') {
case 'ls':
  $ask = $_POST['path'] ?? '/mnt/user';
  $path = strpos($ask, "\0") === false ? realpath($ask) : false;
  if (!$path || !preg_match('#^/mnt(/|$)#', $path)) $say(['error' => $path ? 'This prompt only looks inside /mnt.' : 'No such file or directory']);
  if (!is_dir($path)) $say(['error' => 'That is a file, not a folder.']);
  $names = @scandir($path);
  if ($names === false) $say(['error' => 'Permission denied']);
  $dirs = $files = [];
  foreach (array_diff($names, ['.','..']) as $n) if (is_dir("$path/$n")) $dirs[] = $n; else $files[] = $n;
  natcasesort($dirs); natcasesort($files);
  $out = [];
  foreach ($dirs as $n) $out[] = [$n, 1, 0];
  foreach ($files as $n) $out[] = [$n, 0, 0];
  $all = count($out);
  $out = array_slice($out, 0, 200);
  foreach ($out as &$o) if (!$o[1]) $o[2] = (float)@filesize("$path/{$o[0]}");
  unset($o);
  $say(['path' => $path, 'items' => $out, 'all' => $all]);
case 'df':
  // Unraid's own numbers, so sleeping drives stay asleep
  $out = [];
  foreach (@parse_ini_file("$state/disks.ini", true) ?: [] as $d) {
    $size = (float)($d['fsSize'] ?? 0); $free = (float)($d['fsFree'] ?? 0);
    if (!$size || in_array($d['type'] ?? '', ['Parity']) || ($d['fsStatus'] ?? '') != 'Mounted') continue;
    $out[] = ['name' => $d['name'] ?? '', 'array' => ($d['type'] ?? '') == 'Data', 'size' => $size*1024, 'free' => $free*1024];
  }
  $say(['disks' => $out]);
case 'free':
  $say($mem());
case 'uptime':
  $say(['up' => $up(), 'load' => implode(', ', array_slice(explode(' ', @file_get_contents('/proc/loadavg') ?: ''), 0, 3))]);
case 'tail':
  $h = @fopen('/var/log/syslog', 'r');
  if (!$h) $say(['error' => "Couldn't read the system log."]);
  fseek($h, 0, SEEK_END); $end = ftell($h); fseek($h, max(0, $end-16384));
  $t = stream_get_contents($h); fclose($h);
  $say(['lines' => array_slice(explode("\n", rtrim($t)), -12)]);
case 'top':
  exec("timeout 25 docker stats --no-stream --format '{{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}' 2>/dev/null", $rows, $bad);
  if (!$rows) $say(['error' => "Docker didn't answer. Is it running?"]);
  $out = [];
  foreach ($rows as $r) {$c = explode("\t", $r); if (count($c) == 3) $out[] = [$c[0], (float)$c[1], trim(strtok($c[2], '/'))];}
  usort($out, fn($a, $b) => $b[1] <=> $a[1]);
  $say(['rows' => array_slice($out, 0, 10), 'all' => count($out)]);
case 'neofetch':
  $var = @parse_ini_file("$state/var.ini") ?: [];
  preg_match('/^model name\s*:\s*(.+)$/m', @file_get_contents('/proc/cpuinfo') ?: '', $cpu);
  $say(['host' => $var['NAME'] ?? '', 'os' => 'Unraid '.($var['version'] ?? ''), 'kernel' => php_uname('r'), 'up' => $up(), 'cpu' => trim(preg_replace('/\((R|TM)\)|CPU |@.*$/', '', $cpu[1] ?? '')), 'array' => $var['fsState'] ?? ''] + $mem());
}
http_response_code(400);
$say(['error' => 'unknown command']);
?>
