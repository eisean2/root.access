<?
// Saves the picture picked on the Root Access settings page. The browser has already shrunk it to a 256 pixel PNG.
// Unraid checks the sign-in and the csrf token before this runs.
header('Content-Type: application/json');
$data = base64_decode($_POST['image'] ?? '', true);
$info = $data && strlen($data) < 400000 ? @getimagesizefromstring($data) : false;
if ($_SERVER['REQUEST_METHOD'] != 'POST' || !$info || $info[2] != IMAGETYPE_PNG || $info[0] > 256 || $info[1] > 256) {
  http_response_code(400);
  die(json_encode(['error' => 'That file did not work. Use a PNG, JPG or SVG picture.']));
}
$keep = '/boot/config/plugins/root.access/icon.png';
@mkdir(dirname($keep), 0755, true);
$ok = @file_put_contents($keep, $data) === strlen($data) && @copy($keep, '/usr/local/emhttp/plugins/root.access/custom.png');
if (!$ok) {http_response_code(500); die(json_encode(['error' => 'The picture could not be saved to the boot drive.']));}
echo json_encode(['ok' => true]);
?>
