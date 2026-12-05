// USSD simulator: keeps the chain of key presses like a mobile network does.
const $ = (s) => document.querySelector(s);
let chain = [];
let session = '';

async function send() {
  const res = await fetch('/ussd', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ sessionId: session, serviceCode: '*7711#', phoneNumber: $('#msisdn').value, text: chain.join('*') }),
  });
  const text = await res.text();
  const more = text.startsWith('CON ');
  $('#display').textContent = text.slice(4);
  $('#reply').disabled = !more;
  $('#send').disabled = !more;
  if (more) $('#reply').focus(); else { chain = []; }
}

$('#dial').addEventListener('click', () => {
  chain = [];
  session = crypto.randomUUID();
  send();
});
$('#reply-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#reply').value.trim();
  if (!v) return;
  chain.push(v.replace(/\s/g, ''));
  $('#reply').value = '';
  send();
});
$('#cancel').addEventListener('click', () => {
  chain = [];
  $('#display').textContent = 'Cancelled.';
  $('#reply').disabled = true;
  $('#send').disabled = true;
});
