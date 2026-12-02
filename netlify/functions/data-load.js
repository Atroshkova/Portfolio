// Netlify Function: GET /api/load?key=works
// Reads site data from Netlify Blobs.
// Called by the site pages on load to get latest content.

const SITE_ID = '114377b0-3878-4580-8349-5022c4758d5d';
const STORE   = 'site-data';

async function blobGet(key, token) {
  const url = `https://api.netlify.com/api/v1/blobs/${SITE_ID}/${STORE}/${key}`;
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Blob GET failed: ${res.status}`);
  return res.json();
}

exports.handler = async function(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  };

  const token = process.env.NETLIFY_TOKEN;
  if (!token) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'No token' }) };
  }

  const key = event.queryStringParameters && event.queryStringParameters.key;
  if (!key) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing key' }) };
  }

  try {
    const data = await blobGet(key, token);
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true, data }) };
  } catch(e) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
  }
};
