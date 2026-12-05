// Checks the App Store Connect API key in the build's secrets (ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8) by asking
// Apple for this app, and explains Apple's answer. Prints no secret. Used by .github/workflows/ios.yml.
import { createPrivateKey, sign } from 'node:crypto';

const BUNDLE_ID = 'app.lumipals.coloring';
const { ASC_KEY_ID: keyId, ASC_ISSUER_ID: issuer, ASC_KEY_P8: pem } = process.env;
const fail = (message) => {
  console.log(`::error::${message}`);
  process.exit(1);
};

let key;
try {
  key = createPrivateKey(pem.trim().replace(/\\n/g, '\n'));
} catch {
  fail('ASC_KEY_P8 is not a readable private key: paste the whole AuthKey_….p8 file, BEGIN and END lines included.');
}

const base64url = (data) => Buffer.from(data).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const header = base64url(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' }));
const claims = base64url(JSON.stringify({ iss: issuer, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }));
const signature = sign('sha256', Buffer.from(`${header}.${claims}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');

const response = await fetch(`https://api.appstoreconnect.apple.com/v1/apps?filter[bundleId]=${BUNDLE_ID}`, {
  headers: { Authorization: `Bearer ${header}.${claims}.${signature}` },
});
const body = await response.json().catch(() => ({}));
const errors = (body.errors ?? []).map((e) => `${e.code}: ${e.title}. ${e.detail ?? ''}`).join(' / ');
console.log(`Apple answered ${response.status}. ${errors}`);

if (response.status === 401) {
  fail(
    'Apple does not accept this key. Check that ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 all come from the same ' +
      'key under Users and Access → Integrations → App Store Connect API → Team Keys (not Individual Keys), and that ' +
      'the key is not revoked.',
  );
}
if (response.status === 403) fail('The key works but may not use the App Store Connect API: give it the App Manager (or Admin) role.');
if (!response.ok) fail(`Unexpected answer from Apple (${response.status}).`);
if (!body.data?.length) fail(`The key works, but this team has no app with the bundle id ${BUNDLE_ID}. Create it in App Store Connect (Apps → +).`);
console.log(`The key works and sees the app "${body.data[0].attributes.name}".`);
