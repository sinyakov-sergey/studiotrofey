<?php
/**
 * Студия «Трофей» — обработчик заявок с отправкой на Email
 * Укажите актуальный адрес почты в переменной $recipientEmail перед выкладкой на хостинг.
 */
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$recipientEmail = 'info@studiotrofey.ru'; // <-- Замените на вашу рабочую почту

$name      = trim(strip_tags($_POST['name'] ?? ''));
$phone     = trim(strip_tags($_POST['phone'] ?? ''));
$email     = trim(strip_tags($_POST['email'] ?? ''));
$direction = trim(strip_tags($_POST['direction'] ?? 'Заявка с сайта'));
$message   = trim(strip_tags($_POST['message'] ?? ''));

if ($name === '' || $phone === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Укажите имя и телефон']);
    exit;
}

$subject = '=?UTF-8?B?' . base64_encode("Заявка с сайта Студия «Трофей»: $direction") . '?=';
$bodyText = "Новая заявка с сайта studiotrofey.ru\n"
          . "====================================\n"
          . "Направление: $direction\n"
          . "Имя: $name\n"
          . "Телефон: $phone\n"
          . "Email: " . ($email ?: 'не указан') . "\n\n"
          . "Сообщение:\n" . ($message ?: 'не указано') . "\n";

$headers = "From: noreply@studiotrofey.ru\r\n";
if ($email && filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $headers .= "Reply-To: $email\r\n";
}
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

$sent = @mail($recipientEmail, $subject, $bodyText, $headers);

echo json_encode(['ok' => true, 'sent' => (bool)$sent]);
