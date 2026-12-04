<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON input']);
    exit();
}

$name = isset($data['name']) ? trim($data['name']) : '';
$phone = isset($data['phone']) ? trim($data['phone']) : '';
$email = isset($data['email']) ? trim($data['email']) : '';
$guests = isset($data['guests']) ? trim($data['guests']) : '2';
$vibe = isset($data['vibe']) ? trim($data['vibe']) : 'both';
$date = isset($data['date']) ? trim($data['date']) : '';
$time = isset($data['time']) ? trim($data['time']) : '';

if (empty($name) || empty($phone) || empty($date) || empty($time)) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit();
}

function getConfigValue($key, $default = '') {
    $val = getenv($key);
    if ($val !== false && $val !== '') {
        return $val;
    }
    if (!empty($_ENV[$key])) {
        return $_ENV[$key];
    }
    if (!empty($_SERVER[$key])) {
        return $_SERVER[$key];
    }
    $parentEnv = dirname(__DIR__, 2) . '/.env';
    if (is_readable($parentEnv)) {
        $lines = @file($parentEnv, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (is_array($lines)) {
            foreach ($lines as $line) {
                $trimmed = trim($line);
                if ($trimmed === '' || strpos($trimmed, '#') === 0) {
                    continue;
                }
                if (strpos($trimmed, $key . '=') === 0) {
                    $parsed = trim(substr($trimmed, strlen($key) + 1));
                    return trim($parsed, "\"'");
                }
            }
        }
    }
    return $default;
}

$apiKey = getConfigValue('RESEND_API_KEY', '');
if (empty($apiKey) || strpos($apiKey, 're_your_') === 0) {
    http_response_code(500);
    echo json_encode(['error' => 'Mail service is not configured (missing RESEND_API_KEY)']);
    exit();
}
$toEmail = getConfigValue('RESERVATION_NOTIFICATION_EMAIL', 'cirocoindia@gmail.com');
$fromEmail = getConfigValue('RESERVATION_FROM_EMAIL', 'onboarding@resend.dev');

$safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safePhone = htmlspecialchars($phone, ENT_QUOTES, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safeGuests = htmlspecialchars($guests, ENT_QUOTES, 'UTF-8');
$guestWord = ($guests === '1') ? 'Guest' : 'Guests';
$safeDate = htmlspecialchars($date, ENT_QUOTES, 'UTF-8');
$safeTime = htmlspecialchars($time, ENT_QUOTES, 'UTF-8');
$vibeLabel = ($vibe === 'both') ? 'Both Worlds (Italian &amp; Mexican)' : htmlspecialchars(strtoupper($vibe), ENT_QUOTES, 'UTF-8') . ' FOCUS';

$subject = "🛎️ New Table Reservation: {$name} ({$guests} {$guestWord}) - {$date} at {$time}";

$htmlContent = "
<!DOCTYPE html>
<html>
<head><meta charset='UTF-8'></head>
<body style='margin:0;padding:24px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background-color:#FBF5EB;color:#1C1917;'>
  <table align='center' border='0' cellpadding='0' cellspacing='0' width='100%' style='max-width:580px;background-color:#FEF7EC;border:3px solid #1C1917;border-radius:18px;box-shadow:8px 8px 0px #1C1917;overflow:hidden;'>
    <tr>
      <td style='background-color:#829375;padding:32px 28px;text-align:center;border-bottom:3px solid #1C1917;color:#FEF7EC;'>
        <div style='display:inline-block;background:#FEF7EC;color:#1C1917;font-size:11px;font-weight:900;letter-spacing:0.2em;padding:6px 14px;border-radius:999px;border:2px solid #1C1917;margin-bottom:12px;text-transform:uppercase;'>CIRO CO. • TABLE RESERVATION</div>
        <h1 style='margin:0;font-size:28px;font-weight:900;text-transform:uppercase;'>NEW BOOKING CONFIRMED</h1>
        <p style='margin:8px 0 0;font-size:14px;opacity:0.9;'>A customer has reserved a table online.</p>
      </td>
    </tr>
    <tr>
      <td style='padding:24px 28px 12px;'>
        <table width='100%' style='background:#FFF;border:2px solid #829375;border-radius:12px;padding:18px;text-align:center;'>
          <tr>
            <td>
              <div style='font-size:11px;font-weight:800;letter-spacing:0.15em;text-transform:uppercase;color:#829375;'>PARTY SIZE &amp; SCHEDULE</div>
              <div style='font-size:26px;font-weight:900;color:#829375;margin:6px 0;'>{$safeGuests} {$guestWord}</div>
              <div style='font-size:16px;font-weight:700;color:#1C1917;'>📅 {$safeDate} &nbsp;|&nbsp; ⏰ {$safeTime}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style='padding:12px 28px 24px;'>
        <table width='100%' cellpadding='8' cellspacing='0' style='font-size:14px;'>
          <tr style='border-bottom:1px dashed rgba(28,25,23,0.15);'><td style='color:#6B7280;font-weight:700;'>Name</td><td style='font-weight:800;font-size:15px;'>{$safeName}</td></tr>
          <tr style='border-bottom:1px dashed rgba(28,25,23,0.15);'><td style='color:#6B7280;font-weight:700;'>Phone</td><td><a href='tel:+91{$safePhone}' style='color:#829375;font-weight:800;text-decoration:none;'>+91 {$safePhone}</a></td></tr>
          " . (!empty($safeEmail) ? "<tr style='border-bottom:1px dashed rgba(28,25,23,0.15);'><td style='color:#6B7280;font-weight:700;'>Email</td><td><a href='mailto:{$safeEmail}' style='color:#829375;'>{$safeEmail}</a></td></tr>" : "") . "
          <tr style='border-bottom:1px dashed rgba(28,25,23,0.15);'><td style='color:#6B7280;font-weight:700;'>Vibe</td><td style='font-weight:800;'>{$vibeLabel}</td></tr>
        </table>
        <table width='100%' style='margin-top:24px;'><tr><td align='center'>
          <a href='tel:+91{$safePhone}' style='display:block;background-color:#1C1917;color:#FEF7EC;text-align:center;padding:14px 24px;font-weight:900;text-decoration:none;border-radius:8px;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;box-shadow:4px 4px 0px #829375;'>📞 Call Guest (+91 {$safePhone})</a>
        </td></tr></table>
      </td>
    </tr>
  </table>
</body>
</html>
";

$payloadData = [
    'from' => $fromEmail,
    'to' => $toEmail,
    'subject' => $subject,
    'html' => $htmlContent
];
if (!empty($email)) {
    $payloadData['reply_to'] = $email;
}
$payload = json_encode($payloadData);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json',
    'User-Agent: CiroCo-Reservation/1.0'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $curlError]);
    exit();
}

http_response_code($httpCode >= 200 && $httpCode < 300 ? 200 : $httpCode);
echo $response;
